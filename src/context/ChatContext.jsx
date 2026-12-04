import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { sendChatMessage } from "../services/chatService";
import { getErrorMessage } from "../services/api";

const ChatContext = createContext(null);

/** sessionStorage key prefix; AuthContext clears these on logout. */
export const CHAT_KEY_PREFIX = "stockpulse_chat_";
const MAX_HISTORY = 20; // messages of context sent with each question
export const MAX_MESSAGE_LENGTH = 2000;

const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const loadMessages = (key) => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const toHistory = (messages) =>
  messages
    .filter((m) => !m.error)
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role === "assistant" ? "model" : "user", text: m.text }));

/**
 * One conversation per signed-in user, shared by the floating panel and the /assistant page,
 * kept in sessionStorage so it survives navigation and reloads (but not the browser session).
 */
export function ChatProvider({ children }) {
  const { user } = useAuth();
  const storageKey = `${CHAT_KEY_PREFIX}${user?.id ?? "me"}`;

  const [messages, setMessages] = useState(() => loadMessages(storageKey));
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);
  const controllerRef = useRef(null);

  useEffect(() => {
    sessionStorage.setItem(storageKey, JSON.stringify(messages));
  }, [storageKey, messages]);

  // Cancel an in-flight request if the provider goes away (logout)
  useEffect(() => () => controllerRef.current?.abort(), []);

  const request = useCallback(async (text, prior) => {
    const controller = new AbortController();
    controllerRef.current = controller;
    setPending(true);

    try {
      const reply = await sendChatMessage(text, toHistory(prior), { signal: controller.signal });
      setMessages((ms) => [...ms, { id: uid(), role: "assistant", text: reply, createdAt: Date.now() }]);
    } catch (err) {
      if (err?.code === "ERR_CANCELED") return;
      const text =
        err?.response?.status === 404
          ? "The chat endpoint (POST /api/chat) isn't available on the server yet."
          : getErrorMessage(err, "The assistant couldn't answer right now.");
      setMessages((ms) => [...ms, { id: uid(), role: "assistant", text, error: true, createdAt: Date.now() }]);
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setPending(false);
      }
    }
  }, []);

  const send = useCallback(
    (raw) => {
      const text = raw.trim().slice(0, MAX_MESSAGE_LENGTH);
      if (!text || pending) return false;
      setMessages((ms) => [...ms, { id: uid(), role: "user", text, createdAt: Date.now() }]);
      request(text, messages);
      return true;
    },
    [messages, pending, request]
  );

  /** Re-ask the last question (after an error, or for a fresh answer). */
  const regenerate = useCallback(() => {
    if (pending) return;
    const idx = messages.findLastIndex((m) => m.role === "user");
    if (idx === -1) return;
    setMessages(messages.slice(0, idx + 1));
    request(messages[idx].text, messages.slice(0, idx));
  }, [messages, pending, request]);

  const stop = useCallback(() => controllerRef.current?.abort(), []);

  const clear = useCallback(() => {
    controllerRef.current?.abort();
    setMessages([]);
  }, []);

  const value = useMemo(
    () => ({ messages, pending, open, setOpen, send, regenerate, stop, clear }),
    [messages, pending, open, send, regenerate, stop, clear]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used inside <ChatProvider>");
  return ctx;
}
