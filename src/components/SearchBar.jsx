import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import '../styles/search.css';

export default function SearchBar() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // 300ms Debounce 
    useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            setIsLoading(false);
            return;
        }

        const fetchResults = async () => {
            setIsLoading(true);
            try {
                // Ensure the string is safely URL encoded prior to transmission
                const response = await apiClient.get(`/users/search?q=${encodeURIComponent(query)}`);
                setResults(response.data.results || []);
                setIsOpen(true);
            } catch (err) {
                console.error("Search API lookup failed:", err);
            } finally {
                setIsLoading(false);
            }
        };

        const timeoutId = setTimeout(() => {
            fetchResults();
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [query]);

    const handleResultClick = (displayName) => {
        setQuery('');
        setIsOpen(false);
        // Delegate to the exact Public Profile view
        navigate(`/profile/${encodeURIComponent(displayName)}`);
    };

    return (
        <div className="search-container" ref={dropdownRef}>
            <input
                type="text"
                className="search-input"
                placeholder="Find competitors..."
                value={query}
                onChange={(e) => {
                    setQuery(e.target.value);
                    if (e.target.value.trim().length > 0) setIsOpen(true);
                }}
                onFocus={() => {
                    if (query.trim().length > 0) setIsOpen(true);
                }}
            />
            {isOpen && query.trim() && (
                <div className="search-dropdown">
                    {isLoading ? (
                        <div className="search-empty">Scanning arena...</div>
                    ) : results.length > 0 ? (
                        results.map(user => (
                            <div
                                key={user.userId}
                                className="search-item"
                                onClick={() => handleResultClick(user.displayName)}
                            >
                                {user.profilePictureUrl ? (
                                    <img
                                        src={user.profilePictureUrl}
                                        alt={user.displayName}
                                        className="search-avatar"
                                        onError={(e) => { e.target.style.display = 'none' }} // Fallback behavior
                                    />
                                ) : (
                                    <div className="search-avatar">
                                        {user.displayName.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <div className="search-info">
                                    <span className="search-name">
                                        {user.displayName}
                                        {user.isVerified && (
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#3b82f6' }}>
                                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                                <polyline points="22 4 12 14.01 9 11.01"></polyline>
                                            </svg>
                                        )}
                                    </span>
                                    <span className="search-aura">{user.lifetimeAura} Aura</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="search-empty">No users found.</div>
                    )}
                </div>
            )}
        </div>
    );
}
