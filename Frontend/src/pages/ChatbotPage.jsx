import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../assets/ChatbotPage.css";
import { clearCookies } from '../utils/cookie.js';

const ChatbotPage = ({ user }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const handleLogout = () => {
    clearCookies();
    navigate("/Logout");
  };

  const containerClassName = isSidebarOpen
    ? "chat-container"
    : "chat-container sidebar-closed";

return (
    <div className={containerClassName}>
      <aside className="sidebar">
        <div className="sidebar-content-wrapper">
        
          {}
          <p className="login-info-banner">
            Logged in as:<strong>{user?.Name}</strong>
            <br />
            <br />
            <button onClick={handleLogout} className="logout-btn" title="Logout">
              Logout
            </button>
          </p>
         
          <div className="conversation-list">
            <div className="conversation-item active">
 
  <div className="message-content">
    <h2>How SQL Agent Works</h2>
    <ol>
      <li><strong>Training</strong>:SQL Agent learns your database schema automatically</li>
      <li><strong>Question Processing</strong>: Your natural language question is analyzed</li>
      <li><strong>SQL Generation</strong>: AI generates appropriate SQL queries</li>
      <li><strong>Execution</strong>: Query runs on your SQLite database</li>
      <li><strong>Results</strong>: Data is returned with explanations and visualizations</li>
    </ol>
 
<br />
    <h2>Sample Questions</h2>
    <ul>
      <li>What is the total sales for June 2025?</li>
      <li>Show me average ticket sale by region and its total gross earning in May</li>
      <li>What is the sales count and gross earning by region and status show its trend.</li>
      <li>What is the gross margin of June?</li>
      <li>Show me sales trends over time</li>
    </ul>
 
<br />
    <h2>Powered by:</h2>
    <ul>
      <li>iVantage360 GenAI</li>
   
    </ul>
  </div>
</div>
 
            <div className="conversation-item active">
              <i className='bx bx-message-rounded-dots'></i>
              <span><strong>Chats</strong></span>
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
            <i className='bx bx-menu'></i>
          </button>
         </header>
 
        <div className="chat-content-area">
          <div className="chat-messages">
            <div className="welcome-message">
              <h1>AI DIY Data Access</h1>
             
            </div>
          </div>
          <div className="chat-input-area">
            <form className="chat-input-form">
              <input
                type="text"
                className="chat-input"
                placeholder="Ask me something about the sales data..."
              />
              <button type="submit" className="send-btn" title="Send">
                <i className='bx bxs-send'></i>
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
 
export default ChatbotPage;
