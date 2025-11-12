import React from "react";

export default function ThoughtCard({ thought, onOpen, onDelete }){
  return (
    <div className="card" data-id={thought._id}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
        <div className="summary" style={{flex:1,cursor:'pointer'}} onClick={()=>onOpen(thought)}>
          {thought.summary || thought.text.slice(0,80)}
        </div>
        <div style={{display:'flex',gap:8,marginLeft:8}}>
          <button 
            className="card-icon-btn"
            onClick={(e)=>{e.stopPropagation(); onOpen(thought);}}
            title="View details"
          >
            👁️
          </button>
          <button 
            className="card-icon-btn card-icon-delete"
            onClick={(e)=>{e.stopPropagation(); if(confirm('Delete this thought?')) onDelete(thought._id);}}
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>
      <details onClick={e=>e.stopPropagation()}>
        <summary style={{color:'#718096',fontSize:12,fontWeight:500}}>📄 View Original</summary>
        <div style={{fontSize:13}}>{thought.text}</div>
      </details>
      <div style={{marginTop:10,fontSize:11,color:'#a0aec0'}}>
        {new Date(thought.date).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'})}
      </div>
    </div>
  )
}
