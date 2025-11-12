import React, { useState } from "react";

export default function AddThoughtModal({ onAdd }){
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if(!text.trim()) return;
    setLoading(true);
    await onAdd(text);
    setText("");
    setLoading(false);
  }

  return (
    <div className="thought-input-wrapper">
      <div className="thought-input">
        <input 
          value={text} 
          onChange={e=>setText(e.target.value)} 
          onKeyPress={e=>e.key==='Enter'&&submit()}
          placeholder="What's on your mind today? ✨" 
          className="thought-input-field"
        />
        <button className="organize-btn" onClick={submit} disabled={loading || !text.trim()}>
          {loading? '🤔 Analyzing...':'🧠 Organize My Thought'}
        </button>
      </div>
    </div>
  )
}
