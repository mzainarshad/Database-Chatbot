import React, { useState } from "react";
import "../assets/ChatbotPage.css";
const HardCodedHistory = () => {
  const [isHistoryOpen, setIsHistoryOpen] = useState(true);

  return (
    <div className="history-dropdown">
      <div
        className="history-header"
        onClick={() => setIsHistoryOpen(!isHistoryOpen)}
        style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", padding: "5px 9px", background: "#1c1641", borderRadius: "30px" }}
      >
        <span className="menu-item">
          <span role="img" aria-label="history"></span> History
        </span>
        <span className="arrow">{isHistoryOpen ? "▾" : "▸"}</span>
      </div>

      {isHistoryOpen && (
        <div className="conversation-list" style={{ marginTop: "8px" }}>
          <div className="conversation-item" style={{ padding: "6px 10px", borderRadius: "6px", cursor: "pointer" }}>
            Show top 5 companies by sales
          </div>
          <div className="conversation-item" style={{ padding: "6px 10px", borderRadius: "6px", cursor: "pointer" }}>
            Total sales by region
          </div>
          <div className="conversation-item" style={{ padding: "6px 10px", borderRadius: "6px", cursor: "pointer" }}>
            Monthly gross margin 2025
          </div>
          <div className="conversation-item" style={{ padding: "6px 10px", borderRadius: "6px", cursor: "pointer" }}>
            Customer order trends
          </div>
          <div className="conversation-item" style={{ padding: "6px 10px", borderRadius: "6px", cursor: "pointer" }}>
            Untitled Chat
          </div>
        </div>
      )}
    </div>
  );
};

export default HardCodedHistory;
