import React, { useState, useEffect, useRef } from 'react';
import './AiChat.css';

const AiChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Hello! I'm your MediCare AI Assistant. How can I help you today? You can ask me about symptoms, general healthcare instructions, or how to navigate the portal.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, isOpen]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputValue,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI response logic
    setTimeout(() => {
      let aiText = "Thank you for sharing that. Please remember I'm an AI assistant. For serious or urgent issues, always consult Dr. Sarah Chen or start a New Consultation so a doctor can officially review your symptoms and issue a prescription.";
      
      const lowerInput = inputValue.toLowerCase();
      if (lowerInput.includes('fever') || lowerInput.includes('throat') || lowerInput.includes('cough')) {
        aiText = "Based on symptoms of fever or throat irritation, it could be a common viral throat infection or flu. Rest well, stay hydrated, and monitor your temperature. I recommend initiating a 'New Consultation' tab here so our specialists can officially review your symptoms.";
      } else if (lowerInput.includes('headache') || lowerInput.includes('migraine')) {
        aiText = "Migraines or headaches can be triggered by stress, dehydration, or lack of sleep. Ensure you are in a quiet, dark room, hydrate, and get some rest. If it persists, click the 'New Consultation' tab to book with Dr. Rajan Patel, our neurologist.";
      } else if (lowerInput.includes('appointment') || lowerInput.includes('book')) {
        aiText = "You can easily schedule a visit! Just click the 'New Consultation' tab in the sidebar menu and complete our medical intake form to book an appointment with our specialists.";
      }

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="floating-chat-container">
      {/* Floating Action Button */}
      <button 
        className="chat-toggle-btn" 
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle AI Assistant"
      >
        {isOpen ? '✕' : '💬'}
      </button>

      {/* Collapsible Chat Panel */}
      {isOpen && (
        <div className="ai-chat-panel glass-card animate-fade-in-up">
          {/* Floating Medical Bubble Patterns in background */}
          <div className="chat-bg-bubbles">
            <div className="bubble bubble-cross bubble-1">+</div>
            <div className="bubble bubble-circle bubble-2"></div>
            <div className="bubble bubble-cross bubble-3">+</div>
            <div className="bubble bubble-circle bubble-4"></div>
            <div className="bubble bubble-cross bubble-5">+</div>
            <div className="bubble bubble-circle bubble-6"></div>
          </div>

          <div className="chat-header">
            <div className="chat-header-info">
              <div className="ai-avatar">🤖</div>
              <div>
                <h3 style={{ margin: 0, fontSize: '0.9rem', color: '#fff' }}>MediCare AI Assistant</h3>
                <span className="online-tag"><span className="online-dot"></span> Online</span>
              </div>
            </div>
          </div>

          <div className="chat-messages-area">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-message-bubble ${msg.sender === 'user' ? 'message-user' : 'message-ai'}`}>
                <div className="message-text">{msg.text}</div>
                <div className="message-time">{msg.time}</div>
              </div>
            ))}
            {isTyping && (
              <div className="chat-message-bubble message-ai typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input-area" onSubmit={handleSendMessage}>
            <input
              type="text"
              placeholder="Ask AI Assistant..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">Send</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AiChat;
