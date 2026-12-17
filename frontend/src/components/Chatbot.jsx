import React, { useState, useRef, useEffect } from 'react';
import { api } from '../api';
import './Chatbot.css';

function Chatbot() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: 'Assalam-o-Alaikum! Welcome to Laptop Store. How can I help you find the perfect laptop today?'
    }
  ]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [messages, loading]);

  const sendMessage = async (e) => {
    e?.preventDefault();

    const text = message.trim();

    if (!text || loading) return;

    const previousMessages = messages.slice(-8);

    setMessages(prev => [
      ...prev,
      { role: 'user', text }
    ]);

    setMessage('');
    setLoading(true);

    try {
      const result = await api('/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: text,
          history: previousMessages
        })
      });

      setMessages(prev => [
        ...prev,
        {
          role: 'model',
          text: result.reply
        }
      ]);
    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          role: 'model',
          text: error.message || 'Sorry, something went wrong. Please try again.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-widget">

      {open && (
        <div className="chatbot-window">

          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">
                <i className="bi bi-robot"></i>
              </div>

              <div>
                <h5>Laptop Store AI</h5>
                <span>
                  <span className="chatbot-online"></span>
                  AI Assistant
                </span>
              </div>
            </div>

            <button
              className="chatbot-close"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <div className="chatbot-messages">

            {messages.map((item, index) => (
              <div
                key={index}
                className={`chatbot-message ${item.role === 'user' ? 'user-message' : 'bot-message'}`}
              >
                {item.role === 'model' && (
                  <div className="chatbot-message-avatar">
                    <i className="bi bi-robot"></i>
                  </div>
                )}

                <div className="chatbot-bubble">
                  {item.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chatbot-message bot-message">
                <div className="chatbot-message-avatar">
                  <i className="bi bi-robot"></i>
                </div>

                <div className="chatbot-bubble chatbot-typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef}></div>
          </div>

          <form
            className="chatbot-input-area"
            onSubmit={sendMessage}
          >
            <input
              type="text"
              placeholder="Ask about laptops..."
              value={message}
              onChange={e => setMessage(e.target.value)}
              maxLength={1000}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={!message.trim() || loading}
              aria-label="Send message"
            >
              <i className="bi bi-send-fill"></i>
            </button>
          </form>

          <div className="chatbot-footer">
            Powered by Gemini AI
          </div>

        </div>
      )}

      <button
        className="chatbot-toggle"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close chat' : 'Open chat'}
      >
        <i className={`bi ${open ? 'bi-x-lg' : 'bi-chat-dots-fill'}`}></i>
      </button>

    </div>
  );
}

export default Chatbot;
