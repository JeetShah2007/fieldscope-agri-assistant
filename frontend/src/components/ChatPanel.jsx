import { useState, useRef, useEffect } from "react";
import { chatApi } from "../api/client";

const STARTER_QUESTIONS = [
  "Why are the leaves turning yellow?",
  "How much water does this crop need?",
  "What should I plant next season?",
];

function Avatar({ role }) {
  if (role === "user") {
    return (
      <div className="w-7 h-7 rounded-full bg-moss-700 text-white text-xs font-semibold flex items-center justify-center shrink-0">
        You
      </div>
    );
  }
  return (
    <div className="w-7 h-7 rounded-full bg-wheat-300 text-soil-900 text-xs font-semibold flex items-center justify-center shrink-0">
      FS
    </div>
  );
}

function SourceBadge({ source }) {
  if (!source) return null;
  const isAi = source === "ai";
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded ${
        isAi ? "bg-moss-100 text-moss-700" : "bg-soil-300/30 text-soil-700"
      }`}
      title={isAi ? "Answered by Claude" : "Answered offline using your diagnosis data"}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isAi ? "bg-moss-700" : "bg-soil-500"}`} />
      {isAi ? "AI" : "Offline"}
    </span>
  );
}

export default function ChatPanel({ diagnosisId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function send(text) {
    if (!text.trim() || sending) return;
    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);
    try {
      const { reply, source } = await chatApi.send(
        nextMessages.map(({ role, content }) => ({ role, content })),
        diagnosisId
      );
      setMessages([...nextMessages, { role: "assistant", content: reply, source }]);
    } catch (err) {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: "Sorry, I couldn't reach the assistant just now. Please try again in a moment.",
          source: null,
        },
      ]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="bg-white/60 border border-soil-300/40 rounded-card flex flex-col h-96">
      <div className="px-4 py-3 border-b border-soil-300/40 flex items-center justify-between">
        <h3 className="font-display font-semibold text-moss-900">Ask FieldScope</h3>
        <span className="text-[10px] text-soil-500">
          {messages.some((m) => m.source === "ai")
            ? "AI-powered"
            : "Works offline — no API key needed"}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-sm text-soil-500">Try asking:</p>
            {STARTER_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="block w-full text-left text-sm px-3 py-2 rounded-card bg-moss-50 text-moss-900 hover:bg-moss-100 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex items-end gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <Avatar role={m.role} />
            <div className={`flex flex-col gap-1 max-w-[78%] ${m.role === "user" ? "items-end" : "items-start"}`}>
              <div
                className={`text-sm px-3 py-2 rounded-card ${
                  m.role === "user" ? "bg-moss-700 text-white" : "bg-wheat-100 text-soil-900"
                }`}
              >
                {m.content}
              </div>
              {m.role === "assistant" && <SourceBadge source={m.source} />}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex items-end gap-2">
            <Avatar role="assistant" />
            <div className="text-sm px-3 py-2 rounded-card bg-wheat-100 text-soil-500 flex gap-1 items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-soil-500 animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-soil-500 animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-soil-500 animate-bounce" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="p-3 border-t border-soil-300/40 flex gap-2"
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your crop..."
          className="flex-1 rounded-card border border-soil-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-moss-500"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="px-4 py-2 rounded-card bg-moss-700 text-white text-sm font-medium hover:bg-moss-900 transition-colors disabled:opacity-60"
        >
          Send
        </button>
      </form>
    </div>
  );
}