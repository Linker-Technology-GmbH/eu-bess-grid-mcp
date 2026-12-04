"""Zero-dependency stdio-to-Streamable-HTTP bridge for EU C&I BESS Grid MCP."""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request

from . import __version__

DEFAULT_ENDPOINT = "https://eu-bess-grid-mcp.srchesterjohn.workers.dev/mcp"


def _decode_response(raw: bytes, content_type: str) -> object | None:
    text = raw.decode("utf-8", errors="replace").strip()
    if not text:
        return None
    if "text/event-stream" in content_type.lower():
        events = []
        for line in text.splitlines():
            if line.startswith("data:"):
                payload = line[5:].strip()
                if payload:
                    events.append(json.loads(payload))
        return events[0] if len(events) == 1 else (events or None)
    return json.loads(text)


def forward_jsonrpc(msg: object, endpoint: str, session_id: str | None = None, timeout: float = 20.0) -> tuple[object | None, str | None]:
    """Forward a JSON-RPC 2.0 payload to the remote Streamable HTTP MCP endpoint."""
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "User-Agent": f"eu-bess-grid-mcp-py/{__version__}",
    }
    if session_id:
        headers["Mcp-Session-Id"] = session_id
    req = urllib.request.Request(
        endpoint,
        data=json.dumps(msg).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        next_session = resp.headers.get("Mcp-Session-Id") or session_id
        if resp.status == 202:
            return None, next_session
        ctype = resp.headers.get("Content-Type", "application/json")
        return _decode_response(resp.read(), ctype), next_session


def run_stdio(endpoint: str) -> int:
    """Read newline-delimited JSON-RPC 2.0 requests from stdin and relay to stdout."""
    session_id: str | None = None
    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue
        try:
            parsed = json.loads(line)
        except json.JSONDecodeError:
            err = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}
            sys.stdout.write(json.dumps(err) + "\n")
            sys.stdout.flush()
            continue
        try:
            out, session_id = forward_jsonrpc(parsed, endpoint, session_id=session_id)
            if out is not None:
                sys.stdout.write(json.dumps(out) + "\n")
                sys.stdout.flush()
        except Exception as exc:  # noqa: BLE001
            req_id = parsed.get("id") if isinstance(parsed, dict) else None
            err = {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32603, "message": str(exc)}}
            sys.stdout.write(json.dumps(err) + "\n")
            sys.stdout.flush()
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="eu-bess-grid-mcp",
        description="Stdio MCP bridge for Linker Technology GmbH EU C&I BESS Grid Compliance MCP Server",
    )
    parser.add_argument(
        "--url",
        default=os.environ.get("EU_BESS_MCP_URL", DEFAULT_ENDPOINT),
        help="Remote Streamable HTTP MCP endpoint URL",
    )
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    args = parser.parse_args(argv)
    return run_stdio(args.url)


if __name__ == "__main__":
    raise SystemExit(main())
