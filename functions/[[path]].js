import { handleWorkerRequest } from "../src/worker.js";

export async function onRequest(context) {
  return handleWorkerRequest(context.request);
}
