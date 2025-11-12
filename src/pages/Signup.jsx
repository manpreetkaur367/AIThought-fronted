import React, { useState } from "react";
import { signup } from "../utils/api";
import { useNavigate } from "react-router-dom";

export default function Signup(){
  const [name,setName]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const nav = useNavigate();

  const submit = async ()=>{
    try{
      if (!name || !email || !password) {
        alert('Please fill in all fields');
        return;
      }
      
      const res = await signup({ name, email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data.user.id);
      nav('/');
    }catch(e){ 
      console.error('Signup error:', e);
      const errorMsg = e.response?.data?.message || 'Signup failed. Please try again.';
      alert(errorMsg);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Get Started</h2>
        <p style={{color:'#718096',marginBottom:24}}>Create your account to begin</p>
        <input placeholder="Full Name" value={name} onChange={e=>setName(e.target.value)} />
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="btn" onClick={submit}>Create Account</button>
        <p style={{textAlign:'center',marginTop:20,color:'#718096'}}>
          Already have an account? <a href="/login" style={{color:'#667eea',fontWeight:600}}>Login</a>
        </p>
      </div>
    </div>
  )
}
