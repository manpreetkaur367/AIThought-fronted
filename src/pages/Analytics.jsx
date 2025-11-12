import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as api from "../utils/api";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

const COLORS = {
  Idea: '#3b82f6',
  Plan: '#10b981',
  Worry: '#ef4444',
  Goal: '#fbbf24'
};

export default function Analytics() {
  const [thoughts, setThoughts] = useState([]);
  const [loading, setLoading] = useState(true);
  const userId = localStorage.getItem('userId');
  const navigate = useNavigate();

  useEffect(() => {
    if (userId) {
      loadThoughts();
    } else {
      navigate('/login');
    }
  }, [userId, navigate]);

  const loadThoughts = async () => {
    try {
      const res = await api.getAll(userId);
      setThoughts(res.data || []);
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  // Category counts for pie chart and bar chart
  const getCategoryData = () => {
    const counts = { Idea: 0, Plan: 0, Worry: 0, Goal: 0 };
    thoughts.forEach(t => counts[t.category] = (counts[t.category] || 0) + 1);
    
    return Object.keys(counts).map(category => ({
      name: category,
      value: counts[category],
      emoji: category === 'Idea' ? '💡' : category === 'Plan' ? '🗓️' : category === 'Worry' ? '😟' : '🎯'
    }));
  };

  // Weekly thought activity (last 7 days)
  const getWeeklyData = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      const dateString = date.toDateString();
      
      const dayThoughts = thoughts.filter(t => {
        const thoughtDate = new Date(t.date);
        return thoughtDate.toDateString() === dateString;
      });
      
      const categoryCounts = { Idea: 0, Plan: 0, Worry: 0, Goal: 0 };
      dayThoughts.forEach(t => categoryCounts[t.category]++);
      
      days.push({
        day: dayName,
        ...categoryCounts,
        total: dayThoughts.length
      });
    }
    
    return days;
  };

  // Calculate positive vs negative mood
  const getMoodData = () => {
    const positive = thoughts.filter(t => ['Idea', 'Plan', 'Goal'].includes(t.category)).length;
    const negative = thoughts.filter(t => t.category === 'Worry').length;
    const total = positive + negative;
    
    return {
      positive,
      negative,
      total,
      positivePercent: total > 0 ? ((positive / total) * 100).toFixed(1) : 0,
      negativePercent: total > 0 ? ((negative / total) * 100).toFixed(1) : 0
    };
  };

  // Custom label for pie chart
  const renderCustomizedLabel = ({name, percent }) => {
    return `${name} ${(percent * 100).toFixed(0)}%`;
  };

  if (loading) {
    return (
      <div className="analytics-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  const categoryData = getCategoryData();
  const weeklyData = getWeeklyData();
  const moodData = getMoodData();
  const total = thoughts.length;

  return (
    <div className="analytics-page">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">📊 Analytics Dashboard</h1>
        <p className="page-subtitle">Insights into your thought patterns</p>
      </div>

      {/* Summary Cards */}
      <div className="analytics-summary">
        <div className="summary-card">
          <div className="summary-icon">🧠</div>
          <div className="summary-value">{total}</div>
          <div className="summary-label">Total Thoughts</div>
        </div>
        <div className="summary-card">
          <div className="summary-icon">📈</div>
          <div className="summary-value">
            {weeklyData.reduce((sum, day) => sum + day.total, 0)}
          </div>
          <div className="summary-label">This Week</div>
        </div>
        <div className="summary-card">
          <div className="summary-icon">🔥</div>
          <div className="summary-value">
            {Math.max(...weeklyData.map(d => d.total))}
          </div>
          <div className="summary-label">Peak Day</div>
        </div>
        <div className="summary-card">
          <div className="summary-icon">⭐</div>
          <div className="summary-value">
            {categoryData.reduce((max, cat) => cat.value > max.value ? cat : max, categoryData[0])?.name || 'N/A'}
          </div>
          <div className="summary-label">Top Category</div>
        </div>
      </div>

      {/* Mood Tracker Section */}
      <div className="mood-tracker-section">
        <h3 className="chart-title">😊 Positive vs Negative Mood Tracker</h3>
        <div className="mood-tracker-content">
          <div className="mood-stats">
            <div className="mood-stat positive">
              <div className="mood-stat-icon">😊</div>
              <div>
                <div className="mood-stat-value">{moodData.positive}</div>
                <div className="mood-stat-label">Positive Thoughts</div>
                <div className="mood-stat-percent">{moodData.positivePercent}%</div>
              </div>
            </div>
            <div className="mood-stat negative">
              <div className="mood-stat-icon">😟</div>
              <div>
                <div className="mood-stat-value">{moodData.negative}</div>
                <div className="mood-stat-label">Worries</div>
                <div className="mood-stat-percent">{moodData.negativePercent}%</div>
              </div>
            </div>
          </div>
          
          <div className="mood-bar-container">
            <div className="mood-bar">
              {moodData.positive > 0 && (
                <div 
                  className="mood-bar-positive" 
                  style={{width: `${moodData.positivePercent}%`}}
                >
                  {moodData.positivePercent}%
                </div>
              )}
              {moodData.negative > 0 && (
                <div 
                  className="mood-bar-negative" 
                  style={{width: `${moodData.negativePercent}%`}}
                >
                  {moodData.negativePercent}%
                </div>
              )}
            </div>
            <div className="mood-bar-labels">
              <span className="mood-label-positive">💡 Ideas • 🗓️ Plans • 🎯 Goals</span>
              <span className="mood-label-negative">😟 Worries</span>
            </div>
          </div>

          {moodData.total > 0 && (
            <div className="mood-insight">
              <p>
                {moodData.positive > moodData.negative ? (
                  <>
                    <strong>Great news!</strong> {moodData.positivePercent}% of your thoughts are positive. 
                    You're focusing on growth and solutions! 🌟
                  </>
                ) : moodData.negative > moodData.positive ? (
                  <>
                    <strong>Stay strong!</strong> You have {moodData.negative} worries. 
                    Consider converting some into actionable plans. 💪
                  </>
                ) : (
                  <>
                    <strong>Balanced mindset!</strong> You have an equal mix of positive thoughts and worries. 
                    Keep transforming concerns into goals. ⚖️
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Pie Chart - Category Distribution */}
        <div className="chart-card">
          <h3 className="chart-title">🥧 Thought Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            {categoryData.map(cat => (
              <div key={cat.name} className="legend-item">
                <div className="legend-color" style={{background: COLORS[cat.name]}}></div>
                <span>{cat.emoji} {cat.name}: {cat.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart - Category Counts */}
        <div className="chart-card">
          <h3 className="chart-title">📊 Category Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#667eea" radius={[8, 8, 0, 0]}>
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Line Chart - Weekly Activity */}
        <div className="chart-card chart-card-wide">
          <h3 className="chart-title">📈 Weekly Thought Activity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Idea" stroke={COLORS.Idea} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Plan" stroke={COLORS.Plan} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Worry" stroke={COLORS.Worry} strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Goal" stroke={COLORS.Goal} strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Total Thoughts Line Chart */}
        <div className="chart-card chart-card-wide">
          <h3 className="chart-title">🔢 Total Thoughts Per Day</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="total" 
                stroke="#667eea" 
                strokeWidth={3} 
                dot={{ r: 6, fill: '#667eea' }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insights Section */}
      {total > 0 && (
        <div className="insights-section">
          <h3 className="section-title">💡 Insights</h3>
          <div className="insights-grid">
            <div className="insight-card">
              <span className="insight-icon">🎯</span>
              <p>
                You've organized <strong>{total}</strong> thoughts so far. 
                {total > 50 ? " That's impressive!" : " Keep going!"}
              </p>
            </div>
            <div className="insight-card">
              <span className="insight-icon">📅</span>
              <p>
                You're most active on <strong>
                  {weeklyData.reduce((max, day) => day.total > max.total ? day : max, weeklyData[0]).day}
                </strong>
              </p>
            </div>
            <div className="insight-card">
              <span className="insight-icon">
                {categoryData[0]?.emoji}
              </span>
              <p>
                Your top category is <strong>{categoryData[0]?.name}</strong> with{' '}
                {categoryData[0]?.value} thoughts
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
