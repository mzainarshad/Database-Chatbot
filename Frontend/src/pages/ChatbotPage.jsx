import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import "../assets/ChatbotPage.css";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";
import { BASE_URL } from "../services/configService";
import HardCodedHistory from "../pages/hardcode";

const ChatbotPage = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const handleNewChat = () => {
    setChatHistory([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const currentQuestion = question.trim();
    if (!currentQuestion || isLoading) return;

    setIsLoading(true);

    const newTurn = {
      id: Date.now(),
      question: currentQuestion,
      response: null,
      error: null,
    };

    setChatHistory((prev) => [...prev, newTurn]);
    setQuestion("");

    try {
      const res = await axios.post(`${BASE_URL}/api/query`, {
        question: currentQuestion,
      });

      setChatHistory((prev) =>
        prev.map((turn) =>
          turn.id === newTurn.id ? { ...turn, response: res.data } : turn
        )
      );
    } catch (err) {
      console.error("Error:", err);
      setChatHistory((prev) =>
        prev.map((turn) =>
          turn.id === newTurn.id
            ? { ...turn, error: err.message || "An error occurred" }
            : turn
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const formatCellContent = (value) => {
    if (value === null || value === undefined) return "N/A";
    if (typeof value === "number")
      return value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    return String(value);
  };

  const downloadChartPDF = async (turnId) => {
    const chart = document.getElementById(`chart-container-${turnId}`);
    if (!chart) return;

    const imgElement = chart.querySelector("img");
    if (!imgElement) return;

    try {
      const imgUrl = imgElement.src;
      const img = new Image();
      img.crossOrigin = "anonymous"; // critical line
      img.src = imgUrl;

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "px",
        format: "a4",
      });
      const pageWidth = pdf.internal.pageSize.getWidth() - 40;
      const aspectRatio = img.height / img.width;
      const imgHeight = pageWidth * aspectRatio;

      pdf.addImage(img, "PNG", 20, 20, pageWidth, imgHeight);
      pdf.save(`chart-${turnId}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to export chart. Check console for details.");
    }
  };

  const downloadTableExcel = (turnId) => {
    const table = document.getElementById(`data-table-${turnId}`);
    if (!table) return;
    const wb = XLSX.utils.table_to_book(table, { sheet: "Data" });
    XLSX.writeFile(wb, `table-${turnId}.xlsx`);
  };

  const containerClassName = isSidebarOpen
    ? "chat-container"
    : "chat-container sidebar-closed";

  return (
    <div className={containerClassName}>
      <aside className="sidebar">
        <div className="sidebar-content-wrapper">
          <header className="sidebar-profile">
            <p>
              <strong>AI SQL Chatbot</strong>
            </p>
          </header>

          <div className="sidebar-actions">
            <button onClick={handleNewChat} className="new-chat-btn">
              New Chat
            </button>
          </div>

          <div className="sidebar-footer-info">
            <div className="info-panel">
              <div className="message-content">
                <h2>How SQL Agent Works</h2>
                <ol>
                  <li>Understands your natural language question</li>
                  <li>Generates an optimized SQL query</li>
                  <li>Runs it on your connected SQL database</li>
                  <li>Shows results with tables & charts</li>
                </ol>

                <h2>Sample Questions</h2>
                <ul>
                  <li>Show top 5 stores by sales</li>
                  <li>What are total sales by region?</li>
                  <li>Show sales trends for 2025</li>
                  <li>What is the monthly gross margin?</li>
                </ul>
              </div>
            </div>
<div className="sidebar-footer-info">
  <HardCodedHistory />
</div>

          </div>
        </div>
      </aside>

      <main className="chat-main">
        <header className="chat-main-header">
          <button
            className="sidebar-toggle-btn"
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            title="Toggle Sidebar"
          >
            <svg
              stroke="currentColor"
              fill="currentColor"
              strokeWidth="0"
              viewBox="0 0 24 24"
              height="1em"
              width="1em"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"></path>
            </svg>
          </button>
        </header>

        <div className="chat-content-area">
          <div className="chat-messages">
            <div className="welcome-message">
              <h1>AI-Driven SQL Chatbot</h1>
              <p>Ask questions about your database in plain English.</p>
            </div>

            {chatHistory.map((turn) => (
              <React.Fragment key={turn.id}>
                <div className="question-wrapper">
                  <p className="question-box">{turn.question}</p>
                </div>
                {turn.error && <p className="error-message">{turn.error}</p>}
                {turn.response && (
                  <div className="chat-response">
                    {turn.response.columns?.length > 0 &&
                      turn.response.table?.length > 0 && (
                        <div className="table-section">
                          <header className="section-header">
                            <h2 className="section-heading">Table Results</h2>
                            <button
                              onClick={() => downloadTableExcel(turn.id)}
                              className="export-btn"
                            >
                              Export as Excel
                            </button>
                          </header>
                          <div className="table-container">
                            <table
                              className="styled-table"
                              id={`data-table-${turn.id}`}
                            >
                              <thead>
                                <tr>
                                  {turn.response.columns.map((col) => (
                                    <th key={col}>{col}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {turn.response.table.map((row, idx) => (
                                  <tr key={idx}>
                                    {turn.response.columns.map((col) => (
                                      <td key={col}>
                                        {formatCellContent(row[col])}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                    {turn.response.chart_url && (
                      <div className="chart-section">
                        <header className="section-header">
                          <h2 className="section-heading">
                            {turn.response.chart_title || "Chart"}
                          </h2>
                          <button
                            onClick={() => downloadChartPDF(turn.id)}
                            className="export-btn"
                          >
                            Export as PDF
                          </button>
                        </header>
                        <div
                          className="chart-container"
                          id={`chart-container-${turn.id}`}
                        >
                          <img
                            src={turn.response.chart_url}
                            alt={turn.response.chart_title || "Chart"}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </React.Fragment>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="chat-input-area">
          <form className="chat-input-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="chat-input"
              placeholder="Ask a question about your data..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button
              type="submit"
              className="send-btn"
              title="Send"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="loader"></div>
              ) : (
                <svg
                  stroke="currentColor"
                  fill="white"
                  strokeWidth="0"
                  viewBox="0 0 512 512"
                  height="1em"
                  width="1em"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M476 3.2L12.5 270.6c-18.1 10.4-15.8 35.6 2.2 43.2L121 358.4l287.3-253.2c5.5-4.9 13.3 2.6 8.6 8.3L176 407v80.5c0 23.6 28.5 32.9 42.5 15.8L282 426l124.6 52.2c14.2 6 30.4-2.9 33-18.2l72-432C515 7.8 493.3-6.8 476 3.2z"></path>
                </svg>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default ChatbotPage;
