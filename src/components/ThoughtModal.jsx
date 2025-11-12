import React, { useState } from "react";
import * as api from "../utils/api";

export default function ThoughtModal({ thought, onClose, onUpdate, onDelete }){
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(thought.text);
  const [category, setCategory] = useState(thought.category);
  const [regenerating, setRegenerating] = useState(false);

  const handleSave = async () => {
    try {
      await api.updateCategory(thought._id, category);
      onUpdate({ ...thought, text, category });
      setEditing(false);
    } catch(e) {
      alert('Failed to save changes');
    }
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      // Call backend to regenerate summary
      const res = await api.regenerateSummary(thought._id);
      onUpdate(res.data);
    } catch(e) {
      alert('Failed to regenerate summary');
    }
    setRegenerating(false);
  };

  const handleDelete = async () => {
    if(!confirm('Are you sure you want to delete this thought?')) return;
    try {
      await api.deleteThought(thought._id);
      onDelete(thought._id);
      onClose();
    } catch(e) {
      alert('Failed to delete');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e=>e.stopPropagation()}>
        <div className="modal-header">
          <h3>💭 Thought Details</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        
        <div className="modal-body">
          <div className="modal-section">
            <label>Original Thought</label>
            <div className="thought-text">{thought.text}</div>
          </div>

          <div className="modal-section">
            <label>AI Summary</label>
            <div className="thought-summary">{thought.summary}</div>
          </div>

          <div className="modal-section">
            <label>Category</label>
            <select 
              value={category} 
              onChange={e=>setCategory(e.target.value)}
              className="category-select"
            >
              <option value="Idea">💡 Idea</option>
              <option value="Plan">📋 Plan</option>
              <option value="Worry">😟 Worry</option>
              <option value="Goal">🎯 Goal</option>
            </select>
          </div>

          <div className="modal-section">
            <label>Created</label>
            <div className="thought-date">
              {new Date(thought.date).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={handleRegenerate} disabled={regenerating}>
            {regenerating ? '🔄 Regenerating...' : '🔄 Regenerate Summary'}
          </button>
          <button className="btn-secondary" onClick={handleSave}>
            ✏️ Save Changes
          </button>
          <button className="btn-danger" onClick={handleDelete}>
            🗑️ Delete
          </button>
        </div>
      </div>
    </div>
  );
}
