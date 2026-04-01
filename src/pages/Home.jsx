import React from "react";
import { Link } from "react-router-dom";
import "../styles/home.css";

export default function Home({ user }) {
  return (
    <div className="home-page">
      <div className="home-content">
        <h1>Quiz Portal</h1>
        <p>Test your knowledge. Track progress. Beat your past self.</p>

        <div className="home-buttons">
          {!user ? (
            <>
              <Link to="/login"><button>Login</button></Link>
              <Link to="/signup"><button>Create Account</button></Link>
            </>
          ) : (
            <Link to={`/${user.role}`}>
              <button style={{ padding: '12px 24px', fontSize: '1.2rem', fontWeight: 'bold' }}>
                Go to Dashboard
              </button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}