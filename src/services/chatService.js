import api, { unwrapObject } from "./api";

// POST /api/chat
//   body:     { message: string, history: [{ role: "user" | "model", text: string }] }
//   response: { reply: string }   (also accepts { data: { reply } })
//
// The user is identified from the JWT (sent by api.js); the backend forwards that same
// token to the MCP server so the assistant only ever sees this user's data.

const CHAT_TIMEOUT_MS = 90_000; // tool calls (portfolio, quotes, history) can take a while

export async function sendChatMessage(message, history = [], { signal } = {}) {
  const { data } = await api.post("/chat", { message, history }, { signal, timeout: CHAT_TIMEOUT_MS });
  const payload = unwrapObject(data);
  const reply = payload?.reply ?? payload?.text ?? data?.reply;

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("The assistant returned an empty reply.");
  }
  return reply;
}
