import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LockKeyhole } from 'lucide-react';
import { api, clearToken, getToken, setToken } from '../api';
import { profile } from '../content';
import DisplayControls from '../components/DisplayControls.jsx';
import { useI18n } from '../i18n.jsx';
export default function AdminLoginPage() { const navigate=useNavigate(); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const { t } = useI18n();
  useEffect(()=>{let active=true; if(getToken()){api.getMessages().then(()=>{if(active) navigate('/admin',{replace:true});}).catch(()=>{ if(active) clearToken(); });} return()=>{active=false;};},[navigate]);
  const submit=async(e)=>{e.preventDefault();setBusy(true);setError('');try{const result=await api.login(email,password);if(!result?.token)throw new Error('Login response did not include a token.');setToken(result.token);navigate('/admin',{replace:true});}catch(err){setError(err.message);}finally{setBusy(false);}};
  return <main className="auth-page"><div className="auth-page-controls"><DisplayControls /></div><Link to="/" className="back-link"><ArrowLeft size={16}/> {t('auth.back')}</Link><div className="auth-card"><div className="auth-brand"><span className="auth-icon"><LockKeyhole size={20}/></span><span className="eyebrow">{t('auth.private')}</span></div><h1>{t('auth.welcome')}</h1><p>{t('auth.intro')}</p><form onSubmit={submit}><label>{t('auth.email')}<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username" placeholder="you@example.com"/></label><label>{t('auth.password')}<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password" placeholder="Enter your password"/></label>{error&&<p className="form-error" role="alert">{error}</p>}<button className="btn btn-primary auth-submit" disabled={busy}>{busy?t('auth.signingIn'):t('auth.signIn')} <ArrowRight size={16}/></button></form><span className="auth-foot mono">{t('auth.authorized')}</span></div></main>;
}
