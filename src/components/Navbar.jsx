import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar(){
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('userId');
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    navigate('/login');
  };

  return (
    <div className="navbar">
      <div className="brand">🧠 AI Thought Organizer</div>
      <div className="navlinks">
        <Link to="/">Home</Link>
        <Link to="/categories">Categories</Link>
        <Link to="/analytics">Analytics</Link>
        <Link to="/profile">Profile</Link>
        {isLoggedIn ? (
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Signup</Link>
          </>
        )}
      </div>
    </div>
  )
}
