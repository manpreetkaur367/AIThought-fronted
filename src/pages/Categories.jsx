import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as api from "../utils/api";
import ThoughtCard from "../components/ThoughtCard";
import ThoughtModal from "../components/ThoughtModal";

const categoryConfig = {
  "Idea": { emoji: "💡", color: "#3b82f6", gradient: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)" },
  "Plan": { emoji: "🗓️", color: "#10b981", gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)" },
  "Worry": { emoji: "😟", color: "#ef4444", gradient: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)" },
  "Goal": { emoji: "🎯", color: "#fbbf24", gradient: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)" }
};

export default function Categories(){
  const [thoughts, setThoughts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedThought, setSelectedThought] = useState(null);
  const [viewMode, setViewMode] = useState("overview"); // "overview" or "details"
  const userId = localStorage.getItem('userId');
  const navigate = useNavigate();

  useEffect(() => {
    if (userId) loadThoughts();
    else navigate('/login');
  }, [userId, navigate]);

  useEffect(() => {
    if (selectedCategory && viewMode === "details") {
      const filtered = thoughts.filter(t => t.category === selectedCategory);
      setFiltered(filtered);
    }
  }, [selectedCategory, thoughts, viewMode]);

  const loadThoughts = async () => {
    try {
      const res = await api.getAll(userId);
      setThoughts(res.data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const getCategoryCounts = () => {
    const counts = { Idea: 0, Plan: 0, Worry: 0, Goal: 0 };
    thoughts.forEach(t => counts[t.category] = (counts[t.category] || 0) + 1);
    return counts;
  };

  const handleViewDetails = (category) => {
    setSelectedCategory(category);
    setViewMode("details");
  };

  const handleBackToOverview = () => {
    setViewMode("overview");
    setSelectedCategory(null);
  };

  const handleUpdateThought = (updated) => {
    setThoughts(prev => prev.map(t => t._id === updated._id ? updated : t));
    setSelectedThought(null);
  };

  const handleDeleteThought = async (id) => {
    try {
      await api.deleteThought(id);
      setThoughts(prev => prev.filter(t => t._id !== id));
      setSelectedThought(null);
    } catch(e) {
      console.error(e);
    }
  };

  const counts = getCategoryCounts();

  if (!userId) {
    return null;
  }

  // Overview Mode - Show category cards
  if (viewMode === "overview") {
    return (
      <div className="categories-page">
        <div className="page-header">
          <h1 className="page-title">📂 Categories</h1>
          <p className="page-subtitle">Organize your thoughts by type</p>
        </div>

        <div className="category-grid">
          {Object.keys(categoryConfig).map(category => {
            const config = categoryConfig[category];
            const count = counts[category] || 0;
            
            return (
              <div key={category} className="category-card">
                <div className="category-card-header" style={{background: config.gradient}}>
                  <div className="category-icon">{config.emoji}</div>
                </div>
                <div className="category-card-body">
                  <h3 className="category-name">{category}</h3>
                  <div className="category-count">{count} {count === 1 ? 'thought' : 'thoughts'}</div>
                  <button 
                    className="view-details-btn"
                    onClick={() => handleViewDetails(category)}
                    disabled={count === 0}
                  >
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Details Mode - Show thoughts in selected category
  return (
    <div className="categories-page">
      <div className="page-header">
        <button className="back-btn" onClick={handleBackToOverview}>
          ← Back to Categories
        </button>
        <h1 className="page-title">
          {categoryConfig[selectedCategory].emoji} {selectedCategory}
        </h1>
        <p className="page-subtitle">{filtered.length} {filtered.length === 1 ? 'thought' : 'thoughts'}</p>
      </div>

      <div className="thoughts-list">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div style={{fontSize: 64, marginBottom: 16}}>{categoryConfig[selectedCategory].emoji}</div>
            <h3>No {selectedCategory.toLowerCase()}s yet</h3>
            <p>Start adding thoughts on the Home page!</p>
          </div>
        ) : (
          filtered.map(thought => (
            <div key={thought._id} onClick={() => setSelectedThought(thought)}>
              <ThoughtCard 
                thought={thought} 
                onOpen={setSelectedThought}
                onDelete={handleDeleteThought}
              />
            </div>
          ))
        )}
      </div>

      {selectedThought && (
        <ThoughtModal 
          thought={selectedThought}
          onClose={() => setSelectedThought(null)}
          onUpdate={handleUpdateThought}
          onDelete={handleDeleteThought}
        />
      )}
    </div>
  );
}
