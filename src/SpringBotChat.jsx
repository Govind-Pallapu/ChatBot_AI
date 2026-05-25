import { useState, useRef, useEffect } from "react";

// ── CONFIG ──────────────────────────────────────────────────────────────────
const API_BASE = "http://localhost:8080/ai/generate";

async function callSpringBot(userMessage) {
  const url = `${API_BASE}?message=${encodeURIComponent(userMessage)}`;
  const response = await fetch(url, { method: "GET" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  // Spring Boot often returns plain text — handle both text and JSON
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const data = await response.json();
    return data.reply ?? data.message ?? data.response ?? data.answer ?? JSON.stringify(data);
  }
  return await response.text();
}
// ────────────────────────────────────────────────────────────────────────────

const BOT_NAME = "Chat Buddy😎";
const WELCOME = "Hello! I'm your AI assistant. How can I help you today?";

function TypingDots() {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 0" }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "#9ca3af",
            display: "inline-block",
            animation: `bounce 1.2s infinite`,
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.5; }
          40% { transform: translateY(-5px); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </span>
  );
}

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div
      style={{
        display: "flex",
        flexDirection: isUser ? "row-reverse" : "row",
        alignItems: "flex-start",
        gap: 10,
        animation: "fadeIn 0.25s ease",
        padding: "4px 0",
      }}
    >
      {/* Avatar */}
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: "50%",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 14,
          fontWeight: 600,
          background: isUser ? "#2563eb" : "#1f2937",
          color: "#fff",
          letterSpacing: -0.5,
        }}
      >
        {isUser ? "G" : "AI"}
      </div>

      {/* Bubble */}
      <div
        style={{
          maxWidth: "72%",
          padding: "10px 14px",
          borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          background: isUser ? "#2563eb" : "#f3f4f6",
          color: isUser ? "#fff" : "#111827",
          fontSize: 15,
          lineHeight: 1.6,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
        }}
      >
        {msg.typing ? <TypingDots /> : msg.content}
      </div>
    </div>
  );
}

function Sidebar({ history, onNew }) {
  return (
    <div
      style={{
        width: 240,
        background: "#111827",
        display: "flex",
        flexDirection: "column",
        padding: "16px 12px",
        gap: 8,
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <div style={{ padding: "8px 4px 16px", borderBottom: "1px solid #1f2937" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 700,
              color: "#fff",
            }}
          >
            S
          </div>
          <span style={{ color: "#f9fafb", fontWeight: 600, fontSize: 15 }}>{BOT_NAME}</span>
        </div>
      </div>

      {/* New Chat */}
      <button
        onClick={onNew}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 10px",
          borderRadius: 8,
          border: "1px solid #374151",
          background: "transparent",
          color: "#d1d5db",
          fontSize: 13,
          cursor: "pointer",
          textAlign: "left",
          transition: "background 0.15s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "#1f2937")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        <span style={{ fontSize: 18 }}>+</span> New Chat
      </button>

      {/* History hint */}
      {history.length > 1 && (
        <div style={{ marginTop: 8 }}>
          <p style={{ color: "#6b7280", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, padding: "0 4px", marginBottom: 4 }}>
            Today
          </p>
          <div
            style={{
              padding: "8px 10px",
              borderRadius: 8,
              background: "#1f2937",
              color: "#d1d5db",
              fontSize: 13,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {history.find((m) => m.role === "user")?.content || "Conversation"}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ marginTop: "auto", borderTop: "1px solid #1f2937", paddingTop: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 4px" }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              fontWeight: 600,
              color: "#fff",
            }}
          >
            G
          </div>
          <span style={{ color: "#9ca3af", fontSize: 13 }}>Govindu</span>
        </div>
      </div>
    </div>
  );
}

export default function SpringBotChat() {
  const [messages, setMessages] = useState([
    { id: 0, role: "assistant", content: WELCOME },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleNew = () => {
    setMessages([{ id: 0, role: "assistant", content: WELCOME }]);
    setError(null);
    setInput("");
    inputRef.current?.focus();
  };

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { id: Date.now(), role: "user", content: text };
    const typingMsg = { id: Date.now() + 1, role: "assistant", content: "", typing: true };

    setMessages((prev) => [...prev, userMsg, typingMsg]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const reply = await callSpringBot(text);
      setMessages((prev) =>
        prev.map((m) =>
          m.typing ? { ...m, content: reply, typing: false } : m
        )
      );
    } catch (err) {
      setError("Could not reach the server. Is your Spring Boot app running on http://localhost:8080?");
      setMessages((prev) => prev.filter((m) => !m.typing));
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        background: "#fff",
        overflow: "hidden",
      }}
    >
      {/* Sidebar */}
      <Sidebar history={messages} onNew={handleNew} />

      {/* Main chat area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <div
          style={{
            padding: "14px 24px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#fff",
          }}
        >
          <span style={{ fontWeight: 600, fontSize: 16, color: "#111827" }}>{BOT_NAME}</span>
          <span
            style={{
              fontSize: 12,
              background: "#dcfce7",
              color: "#166534",
              padding: "3px 10px",
              borderRadius: 999,
              fontWeight: 500,
            }}
          >
            ● Online
          </span>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "24px 32px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {messages.map((msg) => (
            <Message key={msg.id} msg={msg} />
          ))}
          {error && (
            <div
              style={{
                padding: "10px 14px",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: 10,
                color: "#b91c1c",
                fontSize: 13,
              }}
            >
              ⚠️ {error}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div
          style={{
            padding: "16px 32px 24px",
            borderTop: "1px solid #e5e7eb",
            background: "#fff",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 10,
              background: "#f9fafb",
              border: "1px solid #e5e7eb",
              borderRadius: 14,
              padding: "10px 12px",
              transition: "border-color 0.15s",
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "#2563eb")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "#e5e7eb")}
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              placeholder="Message SpringBot..."
              rows={1}
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                background: "transparent",
                fontSize: 15,
                color: "#111827",
                resize: "none",
                lineHeight: 1.5,
                maxHeight: 120,
                overflowY: "auto",
                fontFamily: "inherit",
              }}
              onInput={(e) => {
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
              }}
            />
            <button
              onClick={send}
              disabled={!input.trim() || loading}
              style={{
                width: 36,
                height: 36,
                borderRadius: 9,
                border: "none",
                background: input.trim() && !loading ? "#2563eb" : "#e5e7eb",
                color: input.trim() && !loading ? "#fff" : "#9ca3af",
                fontSize: 18,
                cursor: input.trim() && !loading ? "pointer" : "default",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transition: "background 0.15s, color 0.15s",
              }}
              aria-label="Send message"
            >
              ↑
            </button>
          </div>
          <p style={{ textAlign: "center", fontSize: 11, color: "#9ca3af", marginTop: 8 }}>
            Press Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}
