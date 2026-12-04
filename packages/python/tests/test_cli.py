"""Local unit & stdio bridge smoke tests for eu_bess_grid_mcp."""

from __future__ import annotations

import json
import os
import subprocess
import sys
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PKG_SRC = Path(__file__).resolve().parents[1] / "src"
sys.path.insert(0, str(PKG_SRC))

from eu_bess_grid_mcp.cli import forward_jsonrpc  # noqa: E402


class _MockMcpHandler(BaseHTTPRequestHandler):
    def do_POST(self) -> None:  # noqa: N802
        length = int(self.headers.get("Content-Length", "0"))
        body = json.loads(self.rfile.read(length).decode("utf-8"))
        method = body.get("method")
        if method == "notifications/initialized":
            self.send_response(202)
            self.send_header("Mcp-Session-Id", "sess-test-1")
            self.end_headers()
            return
        if method == "initialize":
            res = {
                "jsonrpc": "2.0",
                "id": body["id"],
                "result": {
                    "protocolVersion": "2025-03-26",
                    "serverInfo": {
                        "name": "io.github.Linker-Technology-GmbH/eu-bess-grid-mcp",
                        "version": "1.1.0",
                    },
                },
            }
        else:
            res = {
                "jsonrpc": "2.0",
                "id": body.get("id"),
                "result": {"tools": [{"name": "lookup_eu_bess_grid_standard"}]},
            }
        payload = json.dumps(res).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Mcp-Session-Id", "sess-test-1")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def log_message(self, format: str, *args: object) -> None:  # noqa: A002
        return


class TestPythonBridge(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), _MockMcpHandler)
        cls.port = cls.server.server_address[1]
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()

    def test_forward_and_session(self) -> None:
        url = f"http://127.0.0.1:{self.port}/mcp"
        out, sess = forward_jsonrpc({"jsonrpc": "2.0", "id": 1, "method": "initialize"}, url)
        self.assertEqual(sess, "sess-test-1")
        self.assertEqual(out["result"]["serverInfo"]["version"], "1.1.0")
        ack, sess2 = forward_jsonrpc({"jsonrpc": "2.0", "method": "notifications/initialized"}, url, session_id=sess)
        self.assertIsNone(ack)
        self.assertEqual(sess2, "sess-test-1")

    def test_stdio_subprocess_roundtrip(self) -> None:
        url = f"http://127.0.0.1:{self.port}/mcp"
        env = dict(os.environ)
        env["PYTHONPATH"] = str(PKG_SRC)
        env["EU_BESS_MCP_URL"] = url
        stdin_lines = "\n".join(
            [
                json.dumps({"jsonrpc": "2.0", "id": 1, "method": "initialize"}),
                json.dumps({"jsonrpc": "2.0", "method": "notifications/initialized"}),
                "not-valid-json",
                json.dumps({"jsonrpc": "2.0", "id": 2, "method": "tools/list"}),
            ]
        ) + "\n"
        proc = subprocess.run(
            [sys.executable, "-m", "eu_bess_grid_mcp.cli"],
            input=stdin_lines,
            text=True,
            capture_output=True,
            env=env,
            check=True,
        )
        lines = [json.loads(x) for x in proc.stdout.strip().splitlines()]
        self.assertEqual(len(lines), 3)
        self.assertEqual(lines[0]["id"], 1)
        self.assertEqual(lines[1]["error"]["code"], -32700)
        self.assertEqual(lines[2]["id"], 2)
        self.assertEqual(lines[2]["result"]["tools"][0]["name"], "lookup_eu_bess_grid_standard")


if __name__ == "__main__":
    unittest.main()
