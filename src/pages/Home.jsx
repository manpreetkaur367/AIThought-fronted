import React, { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import AddThoughtModal from "../components/AddThoughtModal";
import ThoughtCard from "../components/ThoughtCard";
import ThoughtModal from "../components/ThoughtModal";
import * as api from "../utils/api";

const categories = ["Idea","Plan","Worry","Goal"];
const categoryEmojis = {
  "Idea": "💡",
  "Plan": "📋",
  "Worry": "😟",
  "Goal": "🎯"
};

export default function Home(){
  const [board, setBoard] = useState({});
  const [userId, setUserId] = useState(null);
  const [selectedThought, setSelectedThought] = useState(null);

  useEffect(()=>{ 
    const id = localStorage.getItem('userId');
    setUserId(id);
    if(id) load(id); 
    else {
      // Initialize empty board
      const grouped = {};
      categories.forEach(c=>grouped[c]=[]);
      setBoard(grouped);
    }
  },[]);

  const load = async (id)=>{
    try{
      const res = await api.getAll(id);
      const items = res.data || [];
      const grouped = {};
      categories.forEach(c=>grouped[c]=[]);
      items.forEach(it=>{ grouped[it.category || 'Idea'].push(it); });
      setBoard(grouped);
    }catch(err){ console.error(err); }
  }

  const handleAdd = async (text)=>{
    if(!userId) {
      alert('Please login or signup first!');
      return;
    }
    try{
      const res = await api.addThought(text);
      const t = res.data;
      setBoard(prev => ({ ...prev, [t.category]: [t, ...(prev[t.category]||[])] }));
    }catch(e){ 
      console.error(e);
      if(e.response?.status === 401) {
        alert('Session expired. Please login again.');
      }
    }
  }

  const onDragEnd = async (result)=>{
    const { destination, source, draggableId } = result;
    if(!destination) return;
    if(destination.droppableId === source.droppableId && destination.index === source.index) return;

    const from = Array.from(board[source.droppableId]);
    const [moved] = from.splice(source.index,1);
    const to = Array.from(board[destination.droppableId]);
    moved.category = destination.droppableId;
    to.splice(destination.index,0,moved);

    setBoard(prev=>({ ...prev, [source.droppableId]: from, [destination.droppableId]: to }));

    try{ await api.updateCategory(draggableId, destination.droppableId); }catch(e){ console.error(e); }
  }

  const handleUpdateThought = (updated) => {
    setBoard(prev => {
      const newBoard = {...prev};
      Object.keys(newBoard).forEach(cat => {
        newBoard[cat] = newBoard[cat].map(t => t._id === updated._id ? updated : t);
      });
      return newBoard;
    });
    setSelectedThought(null);
  };

  const handleDeleteThought = async (id) => {
    try {
      await api.deleteThought(id);
      setBoard(prev => {
        const newBoard = {...prev};
        Object.keys(newBoard).forEach(cat => {
          newBoard[cat] = newBoard[cat].filter(t => t._id !== id);
        });
        return newBoard;
      });
    } catch(e) {
      console.error(e);
    }
  };

  const [showInput, setShowInput] = useState(false);

  return (
    <div className="home-container">
      {!userId && (
        <div className="alert-banner">
          <strong>👋 Welcome to AI Thought Organizer!</strong> Please <a href="/signup">signup</a> or <a href="/login">login</a> to start organizing your thoughts with AI.
        </div>
      )}
      
      {/* Top Input Section */}
      <div className="top-input-section">
        <AddThoughtModal onAdd={handleAdd} />
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board">
          {categories.map(cat=> (
            <Droppable droppableId={cat} key={cat}>
              {(provided)=> (
                <div className="column" ref={provided.innerRef} {...provided.droppableProps}>
                  <h4>{categoryEmojis[cat]} {cat} <span className="count-badge">({(board[cat]||[]).length})</span></h4>
                  {(board[cat]||[]).map((t, idx) => (
                    <Draggable draggableId={t._id} index={idx} key={t._id}>
                      {(p)=> (
                        <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}>
                          <ThoughtCard 
                            thought={t} 
                            onOpen={setSelectedThought}
                            onDelete={handleDeleteThought}
                          />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {/* Floating Add Button */}
      <button 
        className="floating-add-btn" 
        onClick={() => document.querySelector('.thought-input input').focus()}
        title="Add new thought"
      >
        ➕
      </button>
      
      {selectedThought && (
        <ThoughtModal 
          thought={selectedThought}
          onClose={() => setSelectedThought(null)}
          onUpdate={handleUpdateThought}
          onDelete={handleDeleteThought}
        />
      )}
    </div>
  )
}
