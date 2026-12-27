import type { CallToolResult } from "@modelcontextprotocol/server";
import { HttpError } from "../../../shared/errors/httpError.js";

// Turns what a service returns, or the error it throws, into an answer that the agent can read and act on.
export async function toToolResult(run: () => Promise<unknown>): Promise<CallToolResult> {
  try {
    return { content: [{ type: "text", text: JSON.stringify(await run()) }] };
  } catch (err) {
    if (!(err instanceof HttpError)) console.error(err);
    const message = err instanceof HttpError ? err.message : "Something went wrong. Nothing was saved";
    return { content: [{ type: "text", text: message }], isError: true };
  }
}
