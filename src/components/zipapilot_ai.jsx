import { useState, useRef, useEffect } from "react";

export function ZipaPilotAI({ isOpen, onClose, shipments, dashboardData }) {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I am ZipaPilot BOT. I have access to your live shipment ledger. Ask me about delays, customs holds, client stats, busiest lanes, or ask for logistics recommendations!"
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const processQuery = (rawQuery) => {
    const q = rawQuery.toLowerCase().trim();

    if (q.includes("delay") || q.includes("late") || q.includes("sla")) {
      const delayed = shipments.filter((s) => s.delayDays > 0);
      if (delayed.length === 0) {
        return "Excellent news! There are currently no delayed shipments in the system. All deliveries are on track.";
      }
      return (
        `We currently have ${delayed.length} delayed shipments:\n\n` +
        delayed
          .map(
            (s) =>
              `• *${s.shipmentId}* (${s.customer}): Delayed by *${s.delayDays} days*. Route: ${s.origin} ➔ ${s.destination}. Status: ${s.status}`
          )
          .join("\n")
      );
    }

    if (q.includes("customs") || q.includes("hold") || q.includes("clearance")) {
      const customs = shipments.filter((s) => s.customsHold);
      if (customs.length === 0) {
        return "All cargo has cleared customs successfully. There are no active customs holds at this time.";
      }
      return (
        `There are ${customs.length} shipments currently on customs hold:\n\n` +
        customs
          .map(
            (s) =>
              `• *${s.shipmentId}* (${s.customer}) at *${s.origin}* bound for *${s.destination}*.`
          )
          .join("\n")
      );
    }

    if (
      q.includes("summary") ||
      q.includes("stats") ||
      q.includes("report") ||
      q.includes("status")
    ) {
      const metrics = dashboardData.metrics;
      return (
        `Here is a quick operational report summary based on active slicers:\n\n` +
        `• Total Shipments: *${metrics.total}*\n` +
        `• Delivered Today: *${metrics.deliveredToday}*\n` +
        `• In Transit: *${metrics.inTransit}*\n` +
        `• SLA Delays: *${metrics.delayed}*\n` +
        `• Customs Hold: *${metrics.customsHold}*\n\n` +
        `Priority attention is recommended for the delays and customs holds.`
      );
    }

    if (
      q.includes("customer") ||
      q.includes("busiest") ||
      q.includes("client") ||
      q.includes("account")
    ) {
      const custMap = {};
      shipments.forEach((s) => {
        custMap[s.customer] = (custMap[s.customer] || 0) + 1;
      });
      const sorted = Object.entries(custMap).sort((a, b) => b[1] - a[1]);
      if (sorted.length === 0)
        return "No shipment records available to evaluate customer accounts.";
      return `Our busiest customer account is *"${sorted[0][0]}"* with *${sorted[0][1]} active shipments*. \n\nFollowing that is *"${sorted[1]?.[0] || "N/A"}"* with *${sorted[1]?.[1] || 0} shipments*.`;
    }

    if (
      q.includes("lane") ||
      q.includes("route") ||
      q.includes("port") ||
      q.includes("destination")
    ) {
      const lanes = {};
      shipments.forEach((s) => {
        const key = `${s.origin} ➔ ${s.destination}`;
        lanes[key] = (lanes[key] || 0) + 1;
      });
      const sorted = Object.entries(lanes).sort((a, b) => b[1] - a[1]);
      if (sorted.length === 0) return "No routing records found.";
      return `The busiest logistics lane is *"${sorted[0][0]}"* carrying *${sorted[0][1]} shipments*, followed by *"${sorted[1]?.[0] || "N/A"}"* with *${sorted[1]?.[1] || 0} shipments*.`;
    }

    if (
      q.includes("recommend") ||
      q.includes("advice") ||
      q.includes("suggest") ||
      q.includes("action") ||
      q.includes("fix")
    ) {
      const delayed = shipments.filter((s) => s.delayDays > 0);
      const customs = shipments.filter((s) => s.customsHold);

      if (delayed.length === 0 && customs.length === 0) {
        return "System Recommendation: Operations are running at 100% SLA compliance. Recommend maintaining standard routing schedules.";
      }

      let advice = "ZipaPilot BOT Optimization Recommendations:\n\n";
      if (customs.length > 0) {
        advice += `1. **[Customs Resolution]**: Action clearance documents for cargo *${customs.map((c) => c.shipmentId).join(", ")}*. Port agents at origin ports require immediate billing clearance.\n\n`;
      }
      if (delayed.length > 0) {
        advice += `2. **[Mitigation Action]**: We advise re-routing delayed road transport to domestic air corridors for priority clients (e.g. Ludhiana ➔ Delhi hubs).`;
      }
      return advice;
    }

    return (
      "I analyzed our operational ledger. How can I assist you?\n\nTry asking me:\n" +
      "• *'Show me delayed shipments'*\n" +
      "• *'Any customs holds?'*\n" +
      "• *'Give me a summary of stats'*\n" +
      "• *'Who is our busiest customer?'*\n" +
      "• *'Give me recommendations for delays'*"
    );
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userMessage = { sender: "user", text: query };
    setMessages((prev) => [...prev, userMessage]);
    setQuery("");
    setIsTyping(true);

    setTimeout(() => {
      const replyText = processQuery(userMessage.text);
      setMessages((prev) => [...prev, { sender: "ai", text: replyText }]);
      setIsTyping(false);
    }, 900);
  };

  return (
    <div className={`copilot-drawer ${isOpen ? "open" : ""}`}>
      <header className="copilot-header">
        <div className="copilot-title-group">
          <span className="copilot-icon">✨</span>
          <div className="copilot-text-group">
            <h3>ZipaPilot BOT </h3>
            <span>Real-time Analytics Assistant</span>
          </div>
        </div>
        <button className="copilot-close" onClick={onClose} aria-label="Close Chat">
          ✕
        </button>
      </header>

      <div className="copilot-messages" ref={scrollRef}>
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`copilot-msg-bubble ${msg.sender === "user" ? "user" : "ai"}`}
          >
            <span className="copilot-avatar">{msg.sender === "user" ? "👤" : "✨"}</span>
            <div className="copilot-text">
              {msg.text.split("\n").map((line, lIdx) => {
                // simple parser for bold markdown highlights
                let parsedLine = line;
                const boldRegex = /\*(.*?)\*/g;
                const parts = [];
                let lastIndex = 0;
                let match;

                while ((match = boldRegex.exec(line)) !== null) {
                  parts.push(line.substring(lastIndex, match.index));
                  parts.push(<strong key={match.index}>{match[1]}</strong>);
                  lastIndex = boldRegex.lastIndex;
                }
                parts.push(line.substring(lastIndex));

                return (
                  <p key={lIdx} style={{ margin: "2px 0" }}>
                    {parts.length > 1 ? parts : parsedLine}
                  </p>
                );
              })}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="copilot-msg-bubble ai typing">
            <span className="copilot-avatar">✨</span>
            <div className="copilot-text">
              <span className="typing-dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="copilot-input-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask ZipaPilot AI..."
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
