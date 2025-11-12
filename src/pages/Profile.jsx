import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile } from "../utils/api";
import * as api from "../utils/api";

const categoryColors = {
  "Idea": { color: "#3b82f6", gradient: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)", emoji: "💡" },
  "Plan": { color: "#10b981", gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)", emoji: "🗓️" },
  "Worry": { color: "#ef4444", gradient: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)", emoji: "😟" },
  "Goal": { color: "#fbbf24", gradient: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)", emoji: "🎯" }
};

function CircularProgress({ percentage, color, emoji, label }) {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="circular-progress-container">
      <svg className="circular-progress" width="120" height="120">
        <circle
          className="circular-progress-bg"
          cx="60"
          cy="60"
          r={radius}
        />
        <circle
          className="circular-progress-fill"
          cx="60"
          cy="60"
          r={radius}
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
        <text x="60" y="55" textAnchor="middle" fontSize="28">{emoji}</text>
        <text x="60" y="75" textAnchor="middle" fontSize="16" fontWeight="700" fill={color}>
          {percentage.toFixed(0)}%
        </text>
      </svg>
      <div className="circular-progress-label">{label}</div>
    </div>
  );
}

export default function Profile(){
  const [profile, setProfile] = useState(null);
  const [thoughts, setThoughts] = useState([]);
  const userId = localStorage.getItem('userId');
  const navigate = useNavigate();

  useEffect(()=>{ 
    if(userId){ 
      getProfile(userId).then(r=>setProfile(r.data)).catch(()=>{}); 
      api.getAll(userId).then(r=>setThoughts(r.data||[])).catch(()=>{});
    } else {
      navigate('/login');
    }
  },[userId, navigate]);

  const getCategoryCounts = () => {
    const counts = { Idea: 0, Plan: 0, Worry: 0, Goal: 0 };
    thoughts.forEach(t => counts[t.category] = (counts[t.category] || 0) + 1);
    return counts;
  };

  const exportThoughts = (format) => {
    if (!thoughts.length) {
      alert('No thoughts to export');
      return;
    }

    let data, filename, type;
    
    if (format === 'json') {
      data = JSON.stringify(thoughts, null, 2);
      filename = `thoughts-${new Date().toISOString().split('T')[0]}.json`;
      type = 'application/json';
    } else {
      // CSV format
      const headers = ['Date', 'Category', 'Summary', 'Original Text'];
      const rows = thoughts.map(t => [
        new Date(t.date).toLocaleDateString(),
        t.category,
        t.summary?.replace(/"/g, '""') || '',
        t.text.replace(/"/g, '""')
      ]);
      data = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
      filename = `thoughts-${new Date().toISOString().split('T')[0]}.csv`;
      type = 'text/csv';
    }

    const blob = new Blob([data], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const counts = getCategoryCounts();
  const total = thoughts.length;

  if (!userId || !profile) {
    return null;
  }

  return (
    <div className="profile-page">
      {/* Header Section with Gradient */}
      <div className="profile-header">
        <div className="profile-avatar-large">
          {profile?.name?.charAt(0).toUpperCase() || '👤'}
        </div>
        <h1 className="profile-name">{profile?.name || 'Profile'}</h1>
        <p className="profile-email">{profile?.email}</p>
      </div>

      {/* Stats Grid */}
      <div className="profile-stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🧠</div>
          <div className="stat-value">{total}</div>
          <div className="stat-label">Total Thoughts</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📁</div>
          <div className="stat-value">{Object.keys(counts).filter(k=>counts[k]>0).length}</div>
          <div className="stat-label">Categories Used</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-value">
            {profile.createdAt ? Math.floor((new Date() - new Date(profile.createdAt)) / (1000*60*60*24)) : 0}
          </div>
          <div className="stat-label">Days Active</div>
        </div>
      </div>

      {/* Circular Progress Section */}
      <div className="profile-section">
        <h2 className="section-title">📊 Category Distribution</h2>
        <div className="circular-progress-grid">
          {Object.keys(categoryColors).map(category => {
            const count = counts[category] || 0;
            const percentage = total > 0 ? (count / total * 100) : 0;
            const config = categoryColors[category];
            
            return (
              <CircularProgress 
                key={category}
                percentage={percentage}
                color={config.color}
                emoji={config.emoji}
                label={`${category} (${count})`}
              />
            );
          })}
        </div>
      </div>

      {/* Account Info */}
      <div className="profile-section">
        <h2 className="section-title">👤 Account Information</h2>
        <div className="info-card">
          <div className="info-item">
            <span className="info-label">Member Since</span>
            <span className="info-value">
              {new Date(profile.createdAt).toLocaleDateString('en-US', {year:'numeric',month:'long',day:'numeric'})}
            </span>
          </div>
          <div className="info-item">
            <span className="info-label">Email</span>
            <span className="info-value">{profile.email}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Name</span>
            <span className="info-value">{profile.name}</span>
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="profile-section">
        <h2 className="section-title">📥 Export Your Data</h2>
        <div className="export-buttons">
          <button className="export-btn" onClick={()=>exportThoughts('json')}>
            <span className="export-icon">📄</span>
            <div>
              <div className="export-btn-title">Export as JSON</div>
              <div className="export-btn-subtitle">Machine-readable format</div>
            </div>
          </button>
          <button className="export-btn" onClick={()=>exportThoughts('csv')}>
            <span className="export-icon">📊</span>
            <div>
              <div className="export-btn-title">Export as CSV</div>
              <div className="export-btn-subtitle">Spreadsheet compatible</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
