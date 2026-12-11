import React,{useState} from 'react';
import {registerLocalAccount,signInLocalAccount} from './accountStore';
import {Layers3} from 'lucide-react';

export default function AuthScreen({onSignedIn}){
  const [mode,setMode]=useState('welcome');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(event){
    event.preventDefault();setError('');setBusy(true);
    const form=new FormData(event.currentTarget);
    try{const account=mode==='register'?await registerLocalAccount(form.get('email'),form.get('password')):await signInLocalAccount(form.get('email'),form.get('password'));onSignedIn(account)}
    catch(problem){setError(problem.message)}finally{setBusy(false)}
  }
  return <main className="auth-screen"><section className="auth-card">
    <div className="auth-mark"><Layers3 size={37}/></div>
    <h1>{mode==='welcome'?'Welcome to FlowNEST':mode==='register'?'Create your account':mode==='reset'?'Reset password':'Sign in'}</h1>
    {mode==='welcome'?<><p>Pick up where you left off.</p><button className="green-button auth-primary" onClick={()=>setMode('login')}>Continue with email</button><button className="auth-link" onClick={()=>setMode('register')}>Create an account</button></>:mode==='reset'?<><p>Password reset will be available when the account service is connected.</p><button className="outline-button auth-primary" onClick={()=>setMode('login')}>Back to sign in</button></>:<>
      <form noValidate onSubmit={submit} onInput={()=>{if(error)setError('')}}><label>Email<input autoFocus type="email" name="email" autoComplete="email"/></label><label>Password<input type="password" name="password" autoComplete={mode==='register'?'new-password':'current-password'}/>{mode==='register'?<small className="auth-hint">Use at least 6 characters.</small>:null}</label>{error?<p className="auth-error" role="alert">{error}</p>:null}<button className="green-button auth-primary" disabled={busy}>{busy?'Please wait…':mode==='register'?'Create account':'Sign in'}</button></form>
      {mode==='login'?<button className="auth-link" onClick={()=>setMode('reset')}>Forgot password?</button>:null}
      <p className="auth-switch">{mode==='register'?'Already have an account?':'New to FlowNEST?'} <button onClick={()=>{setError('');setMode(mode==='register'?'login':'register')}}>{mode==='register'?'Sign in':'Create an account'}</button></p>
    </>}
    <small>Local prototype account · Cloud sync is not available yet.</small>
  </section></main>;
}
