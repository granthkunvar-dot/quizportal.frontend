import React, { useState, useEffect, useRef } from 'react';
import Pusher from 'pusher-js';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import '../styles/chat.css';

export default function GlobalChat() {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const messagesEndRef = useRef(null);
    const navigate = useNavigate();
    const pusherRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    useEffect(() => {
        const handleOpen = () => setIsOpen(true);
        window.addEventListener('open-global-chat', handleOpen);
        return () => window.removeEventListener('open-global-chat', handleOpen);
    }, []);

    useEffect(() => {
        if (!user) return;

        // Fetch initial history
        apiClient.get('/api/chat/history').then((res) => {
            if (Array.isArray(res.data)) {
                setMessages(res.data);
            } else if (res.data && Array.isArray(res.data.messages)) {
                setMessages(res.data.messages);
            } else {
                console.error("API returned invalid chat history format:", res.data);
                setMessages([]);
            }
        }).catch(err => {
            console.error("Failed to load chat history", err);
            setMessages([]);
        });

        // Initialize Pusher
        const pusher = new Pusher('28fab993b49d569a2914', {
            cluster: 'ap2'
        });
        pusherRef.current = pusher;

        const channel = pusher.subscribe('worldwide-chat');
        channel.bind('new-message', function (data) {
            setMessages((prev) => [...prev, data]);
        });

        return () => {
            channel.unbind_all();
            channel.unsubscribe();
            pusher.disconnect();
        };
    }, [user]);

    const handleSend = async (e) => {
        e.preventDefault();
        const msg = inputValue.trim();
        if (!msg) return;
        setInputValue('');

        try {
            await apiClient.post('/api/chat/message', { message: msg });
        } catch (error) {
            console.error('Failed to send message:', error);
        }
    };

    const formatTime = (isoString) => {
        const d = new Date(isoString);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (!user) return null;

    return (
        <>
            <button
                className={`chat-toggle-btn ${isOpen ? 'hidden' : ''}`}
                onClick={() => setIsOpen(true)}
                style={{ display: isOpen ? 'none' : 'flex' }}
            >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
            </button>

            <div className={`chat-drawer ${isOpen ? 'open' : ''}`}>
                <div className="chat-header">
                    <div className="chat-header-title">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-light, #3b82f6)' }}>
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="2" y1="12" x2="22" y2="12"></line>
                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                        </svg>
                        Worldwide Server
                    </div>
                    <button className="chat-header-close" onClick={() => setIsOpen(false)}>
                        &times;
                    </button>
                </div>

                <div className="chat-messages">
                    {messages.length === 0 ? (
                        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '20px', fontSize: '13px' }}>
                            Welcome to the Arena. Send a message to start chatting!
                        </div>
                    ) : (
                        messages.map((msg) => (
                            <div key={msg.id} className="chat-message">
                                <div
                                    className="chat-avatar-container"
                                    onClick={() => navigate(`/profile/${encodeURIComponent(msg.author.displayName)}`)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {msg.author.profilePictureUrl ? (
                                        <img
                                            src={msg.author.profilePictureUrl}
                                            alt={msg.author.displayName}
                                            className="chat-avatar"
                                            onError={(e) => { e.target.style.display = 'none' }}
                                        />
                                    ) : (
                                        <div className="chat-avatar">{msg.author.displayName.charAt(0).toUpperCase()}</div>
                                    )}
                                </div>
                                <div className="chat-message-content">
                                    <div className="chat-message-header">
                                        <span
                                            className="chat-message-author"
                                            onClick={() => navigate(`/profile/${encodeURIComponent(msg.author.displayName)}`)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {msg.author.displayName}
                                        </span>
                                        {msg.author.isVerified && (
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#3b82f6' }}>
                                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                                <polyline points="22 4 12 14.01 9 11.01"></polyline>
                                            </svg>
                                        )}
                                        {msg.author.title && (
                                            <span className="chat-message-title">{msg.author.title}</span>
                                        )}
                                        <span className="chat-message-aura">{msg.author.lifetimeAura} Aura</span>
                                        <span className="chat-message-time">{formatTime(msg.timestamp)}</span>
                                    </div>
                                    <div className="chat-message-body">
                                        {msg.message}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div className="chat-input-area">
                    <form className="chat-input-form" onSubmit={handleSend}>
                        <input
                            type="text"
                            className="chat-input"
                            placeholder="Message #worldwide"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            maxLength={500}
                        />
                        <button type="submit" className="chat-send-btn" disabled={!inputValue.trim()}>
                            Send
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
