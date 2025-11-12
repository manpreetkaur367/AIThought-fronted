import React, { useState } from "react";
import { login } from "../utils/api";
import { useNavigate } from "react-router-dom";

export default function Login(){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const nav = useNavigate();

  const submit = async ()=>{
    try{
      if (!email || !password) {
        alert('Please fill in all fields');
        return;
      }
      
      const res = await login({ email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data.user.id);
      nav('/');
    }catch(e){ 
      console.error('Login error:', e);
      const errorMsg = e.response?.data?.message || 'Login failed. Please try again.';
      alert(errorMsg);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Welcome Back</h2>
        <p style={{color:'#718096',marginBottom:24}}>Login to organize your thoughts</p>
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="btn" onClick={submit}>Login</button>
        <p style={{textAlign:'center',marginTop:20,color:'#718096'}}>
          Don't have an account? <a href="/signup" style={{color:'#667eea',fontWeight:600}}>Sign up</a>
        </p>
      </div>
    </div>
  )
}
