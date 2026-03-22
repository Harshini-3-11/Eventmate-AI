import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { eventAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const QUICK_PROMPTS = [
  "How do I book an event?",
  "What are VIP seats?",
  "Show me upcoming events",
  "How do I view my tickets?",
  "What payment methods are accepted?",
];

const EMOJI_MAP = {
  MUSIC: "🎵", TECH: "💻", FOOD: "🍽️", SPORTS: "🏃",
  ART: "🎨", BUSINESS: "💼", EDUCATION: "📚", OTHER: "🎭",
};

function getAssistantReply(message, events) {
  const msg = message.toLowerCase();

  if (msg.includes("book")) {
    return {
      text: `**How to book an event on EventMate:**\n\n**Step 1 —** Go to **Events** in the sidebar\n**Step 2 —** Click on any event card to open it\n**Step 3 —** Click **🎟️ Choose Seats** on the event page\n**Step 4 —** Click any green seat to select it (click again to deselect)\n**Step 5 —** Click **Proceed to Pay**\n**Step 6 —** Choose your payment method and confirm\n\nYour booking is confirmed and a QR ticket is generated automatically! 🎉`,
      type: "guide",
    };
  }

  if (msg.includes("vip") || msg.includes("seat")) {
    return {
      text: `**EventMate has two seat categories:**\n\n👑 **VIP Seats**\n• Premium front-row positions\n• Higher price\n• Shown in **gold** on the seat map\n\n🎟️ **Normal Seats**\n• Standard seating at affordable prices\n• Shown in **blue** on the seat map\n\nOn the seat map: **green** = available, **red** = already booked. Just click a green seat to select it!`,
      type: "info",
    };
  }

  if (msg.includes("payment") || msg.includes("pay")) {
    return {
      text: `**Accepted Payment Methods:**\n\n📱 **UPI** — Scan the QR code with GPay, PhonePe, Paytm or any UPI app\n💳 **Card** — Debit or Credit card\n👛 **Wallet** — Digital wallet\n\nOnce payment is confirmed, your booking becomes **CONFIRMED** and your QR entry ticket is ready instantly!`,
      type: "info",
    };
  }

  if (msg.includes("ticket") || msg.includes("qr")) {
    return {
      text: `**How to view your tickets & QR codes:**\n\n1. Click **My Bookings** in the sidebar\n2. Find your confirmed booking\n3. Click the **QR** button to view your entry pass\n4. Or go to **QR Passes** in the sidebar\n\nJust show the QR code at the event entrance — screenshot it or keep it open on your phone! 📱`,
      type: "info",
    };
  }

  if (msg.includes("show") || msg.includes("event") || msg.includes("upcoming")) {
    if (!events || events.length === 0) {
      return {
        text: `No events are currently available. Check back soon!\n\nYou can browse the **Events** page to see all upcoming listings.`,
        type: "events",
        events: [],
      };
    }
    return {
      text: `Here are the available events right now! Click any card to view details and book. 🎉`,
      type: "events",
      events: events.slice(0, 5),
    };
  }

  if (msg.includes("cancel") || msg.includes("refund")) {
    return {
      text: `**Cancelling a Booking:**\n\nTo cancel, please contact the event organizer through the event details page.\n\n**Booking Statuses:**\n• 🟡 **PENDING** — payment not completed yet\n• 🟢 **CONFIRMED** — booking is active\n• 🔴 **CANCELLED** — booking has been cancelled\n\nFor refunds, reach out to the event organizer directly.`,
      type: "info",
    };
  }

  if (msg.includes("hi") || msg.includes("hello") || msg.includes("hey") || msg.includes("help")) {
    return {
      text: `👋 Hello! I'm your EventMate AI Assistant.\n\nI can help you with:\n• 📋 **Booking events** — step-by-step guide\n• 🪑 **Seat categories** — VIP vs Normal\n• 🎫 **Viewing tickets** and QR codes\n• 💳 **Payment methods**\n• 📅 **Browse events** available now\n\nTry one of the quick prompts below or just ask me anything!`,
      type: "welcome",
    };
  }

  return {
    text: `I'm not sure about that, but I'm happy to help!\n\nTry asking:\n• "How do I book an event?"\n• "What are VIP seats?"\n• "Show me upcoming events"\n• "How do I view my tickets?"`,
    type: "default",
  };
}

function formatText(text) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <span key={i}>
        {parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)}
        {i < lines.length - 1 && <br />}
      </span>
    );
  });
}

function EventCard({ event, navigate }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={() => navigate(`/events/${event.id}`)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "var(--card2)",
        border: `1.5px solid ${hovered ? "var(--green)" : "var(--border)"}`,
        borderRadius: 12,
        padding: "12px 14px",
        marginTop: 10,
        cursor: "pointer",
        transition: "all .18s",
        transform: hovered ? "translateY(-1px)" : "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          background: "rgba(99,102,241,.15)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem",
        }}>
          {EMOJI_MAP[event.category] || "🎭"}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: ".875rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--text)" }}>
            {event.title}
          </div>
          <div style={{ fontSize: ".75rem", color: "var(--muted2)", marginTop: 2 }}>
            📅 {event.eventDate?.split("T")[0]} · 📍 {event.venue}
          </div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontWeight: 800, fontSize: ".9rem", color: "var(--green)" }}>
            ₹{event.normalPrice || event.price || 0}
          </div>
          <div style={{ fontSize: ".7rem", color: "var(--muted2)" }}>
            {event.availableSeats} left
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AIAssistantPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput]       = useState("");
  const [events, setEvents]     = useState([]);
  const [typing, setTyping]     = useState(false);
  const bottomRef               = useRef(null);
  const eventsRef               = useRef([]);

  useEffect(() => { eventsRef.current = events; }, [events]);

  useEffect(() => {
    eventAPI.getAll().then(r => setEvents(r.data.data || [])).catch(() => {});
    const firstName = user?.name?.split(" ")[0] || "there";
    setMessages([{
      id: 1, role: "assistant", type: "welcome",
      text: `👋 Hi ${firstName}! I'm your EventMate AI Assistant.\n\nI can help you book events, explain seat categories, show available events, and guide you through the platform.\n\nWhat would you like to know?`,
    }]);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = useCallback(async (text) => {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput("");
    setMessages(prev => [...prev, { id: Date.now(), role: "user", text: msg }]);
    setTyping(true);
    await new Promise(r => setTimeout(r, 700 + Math.random() * 400));
    const reply = getAssistantReply(msg, eventsRef.current);
    setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", ...reply }]);
    setTyping(false);
  }, [input]);

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <div style={{
      display: "flex", flexDirection: "column",
      height: "calc(100vh - 120px)", maxWidth: 780, margin: "0 auto",
    }}>

      {/* ── Chat messages ── */}
      <div style={{
        flex: 1, overflowY: "auto", display: "flex",
        flexDirection: "column", gap: 16, padding: "6px 2px",
      }}>
        {messages.map(msg => (
          <div key={msg.id} style={{
            display: "flex", gap: 10, alignItems: "flex-end",
            justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
          }}>
            {/* Bot avatar */}
            {msg.role === "assistant" && (
              <div style={{
                width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
                background: "linear-gradient(135deg,#6366f1,#22c55e)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1rem", marginBottom: 2, boxShadow: "0 0 0 3px rgba(99,102,241,.15)",
              }}>🤖</div>
            )}

            <div style={{ maxWidth: "78%" }}>
              {/* Bubble */}
              <div style={{
                padding: "12px 16px",
                fontSize: ".875rem", lineHeight: 1.7,
                borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                ...(msg.role === "user" ? {
                  background: "linear-gradient(135deg,#6366f1,#4f46e5)",
                  color: "#fff",
                  boxShadow: "0 4px 14px rgba(99,102,241,.3)",
                } : {
                  background: "var(--card)",
                  border: "1.5px solid var(--border)",
                  color: "var(--text)",
                }),
              }}>
                {formatText(msg.text)}
              </div>

              {/* Event cards */}
              {msg.type === "events" && msg.events?.length > 0 && (
                <div>
                  {msg.events.map(ev => (
                    <EventCard key={ev.id} event={ev} navigate={navigate} />
                  ))}
                  <button
                    onClick={() => navigate("/events")}
                    style={{
                      marginTop: 10, fontSize: ".8rem", fontWeight: 600,
                      color: "var(--accent)", background: "transparent",
                      border: "1.5px solid var(--border)", borderRadius: 8,
                      padding: "6px 14px", cursor: "pointer", fontFamily: "inherit",
                    }}
                  >Browse All Events →</button>
                </div>
              )}
            </div>

            {/* User avatar */}
            {msg.role === "user" && (
              <div style={{
                width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
                background: "linear-gradient(135deg,var(--accent),var(--green))",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 800, fontSize: ".78rem", color: "#fff", marginBottom: 2,
              }}>
                {user?.name?.slice(0, 2).toUpperCase() || "ME"}
              </div>
            )}
          </div>
        ))}

        {/* Typing indicator */}
        {typing && (
          <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
            <div style={{
              width: 34, height: 34, borderRadius: "50%",
              background: "linear-gradient(135deg,#6366f1,#22c55e)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1rem", boxShadow: "0 0 0 3px rgba(99,102,241,.15)",
            }}>🤖</div>
            <div style={{
              background: "var(--card)", border: "1.5px solid var(--border)",
              borderRadius: "18px 18px 18px 4px", padding: "14px 18px",
              display: "flex", gap: 5, alignItems: "center",
            }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: "50%", background: "var(--muted2)",
                  animation: "typingBounce 1.2s infinite", animationDelay: `${i * 0.2}s`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── Quick prompts ── */}
      <div style={{ padding: "12px 0 8px", display: "flex", gap: 8, flexWrap: "wrap" }}>
        {QUICK_PROMPTS.map(q => (
          <button key={q} onClick={() => sendMessage(q)}
            style={{
              padding: "6px 13px", borderRadius: 20, fontSize: ".75rem", fontWeight: 500,
              background: "var(--card)", border: "1.5px solid var(--border)",
              color: "var(--muted2)", cursor: "pointer", fontFamily: "inherit",
              whiteSpace: "nowrap", transition: "all .15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--text)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--muted2)"; }}
          >{q}</button>
        ))}
      </div>

      {/* ── Input bar ── */}
      <div style={{
        display: "flex", gap: 10,
        borderTop: "1.5px solid var(--border)", paddingTop: 12,
      }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask me anything about EventMate..."
          style={{
            flex: 1, background: "var(--input)", border: "1.5px solid var(--border)",
            borderRadius: 12, padding: "12px 16px", color: "var(--text)",
            fontSize: ".9rem", fontFamily: "inherit", outline: "none", transition: "border-color .2s",
          }}
          onFocus={e => e.target.style.borderColor = "var(--accent)"}
          onBlur={e => e.target.style.borderColor = "var(--border)"}
        />
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim()}
          style={{
            padding: "12px 22px",
            background: input.trim() ? "linear-gradient(135deg,#6366f1,#4f46e5)" : "var(--card2)",
            border: "1.5px solid " + (input.trim() ? "transparent" : "var(--border)"),
            borderRadius: 12, color: input.trim() ? "#fff" : "var(--muted)",
            fontWeight: 700, fontSize: "1rem", cursor: input.trim() ? "pointer" : "default",
            transition: "all .2s", fontFamily: "inherit",
            boxShadow: input.trim() ? "0 4px 14px rgba(99,102,241,.35)" : "none",
          }}
        >➤</button>
      </div>

      <style>{`
        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}