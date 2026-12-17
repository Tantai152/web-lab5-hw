import { useState, useRef } from 'react';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';

export default function ChatRoom({ roomId, dispatch }) {
  const { activeSocketCount } = useRealtimeRoom(roomId, dispatch);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const optimisticMessage = {
      _id: `msg-${Date.now()}`,
      senderName: 'Demo User',
      text: input,
      verifiedToken: true,
      createdAt: new Date().toISOString(),
    };

    // Optimistic local append
    setMessages((prev) => [...prev, optimisticMessage]);
    setInput('');
    scrollToBottom();

    // Attempt backend submit with fallback to local append if offline.
    try {
      const res = await fetch(
        `http://localhost:5000/api/rooms/${roomId}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer demo-token',
          },
          body: JSON.stringify({ senderName: 'Demo User', text: input }),
        }
      );
      if (!res.ok) throw new Error('Backend offline');
    } catch {
      // Fallback: message already appended locally; keep it as-is.
    }
  };

  return (
    <section className="chat-room">
      <div className="connection-status active">
        Active WebSockets: {activeSocketCount}
      </div>

      <div className="messages" ref={messagesEndRef}>
        {messages.map((msg) => (
          <div key={msg._id} className="message-bubble">
            <strong>{msg.senderName}:</strong> {msg.text}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="composer">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="submit" className="send-button">
          Send
        </button>
      </form>
    </section>
  );
}