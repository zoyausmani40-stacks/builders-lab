// import React, { createContext, useContext, useEffect, useState } from 'react';
// import './App.css';
// import { Routes, Route, Navigate, Link, useNavigate, useParams } from 'react-router-dom';
// import { io } from 'socket.io-client';
// import api from './api';
// import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
// import AdvancedFeatures, { AIHelper, DuplicateChecker, FeedbackForm } from './components/AdvancedFeatures.jsx';
// import WorkerManagement from './components/WorkerManagement.jsx';
// import OfficerManagement from './components/OfficerManagement.jsx';

// const AuthCtx = createContext(null);
// const useAuth = () => useContext(AuthCtx);
// const moneyDate = d => new Date(d).toLocaleString();
// const statusLabel = s => (s || '').replace('_',' ').replace(/\b\w/g, c=>c.toUpperCase());
// function App(){
//   const [user,setUser]=useState(null), [loading,setLoading]=useState(true);
//   useEffect(()=>{ api.get('/auth/me').then(r=>setUser(r.data.user)).catch(()=>{}).finally(()=>setLoading(false)); },[]);
//   const login = data => { localStorage.setItem('civicgrid_token',data.token); setUser(data.user); };
//   const logout = () => { localStorage.removeItem('civicgrid_token'); setUser(null); };
//   if(loading) return <div className="loading">Loading CivicGrid…</div>;
//   return <AuthCtx.Provider value={{user,login,logout}}>
//     <div className="app-shell"><Header/>
//       <main className="container"><Routes>
//         <Route path="/" element={user?<Dashboard/>:<Landing/>}/>
//         <Route path="/login" element={user?<Navigate to="/"/>:<AuthPage/>}/>
//         <Route path="/register" element={user?<Navigate to="/"/>:<AuthPage register/>}/>
//         <Route path="/new" element={<Guard><NewIssue/></Guard>}/>
//         <Route path="/issues" element={<Guard><Issues/></Guard>}/>
//         <Route path="/issues/:id" element={<Guard><IssueDetail/></Guard>}/><Route path="/advanced" element={<Guard><AdvancedFeatures/></Guard>}/>
//         <Route path="*" element={<Navigate to="/"/>}/>
//       </Routes></main>
//       <footer>© {new Date().getFullYear()} CivicGrid · Connecting citizens with local authorities</footer>
//     </div>
//   </AuthCtx.Provider>;
// }
// function Header(){ const {user,logout}=useAuth(); return <header className="topbar"><Link className="brand" to="/"> <span className="brand-mark">CG</span><span>CivicGrid<small>COMMUNITY ACTION, TRACKED</small></span></Link><nav>{user?<><Link to="/">Dashboard</Link><Link to="/issues">Complaints</Link><Link to="/advanced">Advanced</Link>{user.role==='citizen'&&<Link className="nav-cta" to="/new">+ Report issue</Link>}<span className="user-chip">{user.name.split(' ')[0]} · {user.role}</span><button className="btn btn-ghost" onClick={logout}>Logout</button></>:<><Link to="/login">Login</Link><Link className="nav-cta" to="/register">Get started</Link></>}</nav></header> }
// function Guard({children}){const {user}=useAuth();return user?children:<Navigate to="/login"/>}
// function Landing(){return <section className="hero"><div className="hero-copy"><span className="eyebrow">A BETTER WAY TO FIX YOUR NEIGHBOURHOOD</span><h1>Small reports.<br/><em>Meaningful change.</em></h1><p>Report potholes, overflowing bins, broken streetlights and other civic issues. Follow every update until the work is done.</p><div className="hero-actions"><Link className="btn btn-primary" to="/register">Report an issue <span>→</span></Link><Link className="btn btn-outline" to="/login">Sign in</Link></div><div className="hero-points"><span>✓ Location-aware reporting</span><span>✓ Transparent tracking</span><span>✓ Accountable action</span></div></div><div className="hero-art"><div className="art-card card-main"><div className="art-top"><span className="live-dot"></span> COMMUNITY UPDATE <span className="art-time">JUST NOW</span></div><div className="mini-map"><div className="road road-a"></div><div className="road road-b"></div><div className="road road-c"></div><span className="map-pin">●</span><span className="map-label">Reported nearby</span></div><div className="art-bottom"><div><b>Streetlight repair</b><small>Assigned to field team</small></div><span className="pill pill-blue">In progress</span></div></div><div className="floating-note"><span>✓</span><div><b>Issue resolved</b><small>Community notified</small></div></div></div></section>}
// function AuthPage({register=false}){const {login}=useAuth(),nav=useNavigate();const [form,setForm]=useState({name:'',email:'',password:'',phone:''}),[error,setError]=useState(''),[busy,setBusy]=useState(false);const change=e=>setForm({...form,[e.target.name]:e.target.value});const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{const r=await api.post(register?'/auth/register':'/auth/login',form);login(r.data);nav('/')}catch(err){setError(err.response?.data?.message||'Something went wrong')}finally{setBusy(false)}};return <div className="auth-wrap"><div className="auth-aside"><span className="eyebrow">CIVICGRID ACCESS</span><h2>{register?'Your neighbourhood. Your voice.':'Welcome back.'}</h2><p>{register?'Create a citizen account to report issues and follow their progress.':'Sign in to follow reports, manage assignments or oversee civic services.'}</p></div><form className="panel auth-form" onSubmit={submit}><h2>{register?'Create your account':'Sign in'}</h2><p className="muted">{register?'It takes less than a minute.':'Use your CivicGrid credentials.'}</p>{register&&<Field label="Full name"><input name="name" value={form.name} onChange={change} required placeholder="Your name"/></Field>}<Field label="Email address"><input name="email" type="email" value={form.email} onChange={change} required placeholder="you@example.com"/></Field>{register&&<Field label="Phone (optional)"><input name="phone" value={form.phone} onChange={change} placeholder="Phone number"/></Field>}<Field label="Password"><input name="password" type="password" value={form.password} onChange={change} minLength="8" required placeholder="At least 8 characters"/></Field>{error&&<div className="alert">{error}</div>}<button className="btn btn-primary full" disabled={busy}>{busy?'Please wait…':register?'Create account':'Sign in'}</button><p className="form-switch">{register?'Already registered?':'New to CivicGrid?'} <Link to={register?'/login':'/register'}>{register?'Sign in':'Create an account'}</Link></p></form></div>}
// function Field({label,children}){return <label className="field"><span>{label}</span>{children}</label>}
// function Dashboard(){const {user}=useAuth();return user.role==='citizen'?<CitizenHome/>:user.role==='worker'?<WorkerHome/>:<AdminHome/>}
// function CitizenHome(){const [issues,setIssues]=useState([]);useEffect(()=>{load();const t=setInterval(load,12000);return()=>clearInterval(t)},[]);async function load(){try{setIssues((await api.get('/issues')).data)}catch{}}const resolved=issues.filter(x=>x.status==='resolved').length;return <><PageTitle eyebrow="CITIZEN DASHBOARD" title="Your community, in view." sub="Track the issues you have reported and stay informed at every step." action={<Link className="btn btn-primary" to="/new">＋ Report an issue</Link>}/><Stats items={ [['My reports',issues.length],['In progress',issues.filter(x=>['assigned','in_progress','under_review'].includes(x.status)).length],['Resolved',resolved]] }/><h3 className="section-heading">Recent reports</h3><IssueList issues={issues.slice(0,5)}/></>}
// function WorkerHome(){const [issues,setIssues]=useState([]);const load=()=>api.get('/issues').then(r=>setIssues(r.data)).catch(()=>{});useEffect(()=>{load();const t=setInterval(load,10000);return()=>clearInterval(t)},[]);return <><PageTitle eyebrow="FIELD OPERATIONS" title="Your assigned work." sub="Update progress from the field and attach evidence when a job is complete."/><Stats items={ [['Assigned',issues.filter(x=>x.status==='assigned').length],['In progress',issues.filter(x=>x.status==='in_progress').length],['Resolved',issues.filter(x=>x.status==='resolved').length]] }/><IssueList issues={issues}/></>}
// function AdminHome(){const {user}=useAuth();const [stats,setStats]=useState(null),[issues,setIssues]=useState([]);const load=()=>Promise.all([api.get('/dashboard/stats'),api.get('/issues')]).then(([a,b])=>{setStats(a.data);setIssues(b.data)}).catch(()=>{});useEffect(()=>{load();const t=setInterval(load,15000);return()=>clearInterval(t)},[]);return <><PageTitle eyebrow="OPERATIONS OVERVIEW" title="Civic services, at a glance." sub="Monitor incoming reports, resolution performance and work across departments."/><Stats items={ [['Total complaints',stats?.total??'—'],['Open complaints',stats?.open??'—'],['Resolved',stats?.resolved??'—'],['Registered users',stats?.users??'—']] }/><div className="two-col"><section className="panel"><h3>Complaint status</h3>{Object.entries(stats?.byStatus||{}).map(([k,v])=><div className="bar-row" key={k}><span>{statusLabel(k)}</span><div className="bar-track"><i style={{width:`${stats.total?100*v/stats.total:0}%`}}/></div><b>{v}</b></div>)}</section><section className="panel"><h3>By category</h3>{(stats?.byCategory||[]).map(x=><div className="bar-row" key={x._id}><span>{x._id}</span><div className="bar-track"><i style={{width:`${stats.total?100*x.count/stats.total:0}%`}}/></div><b>{x.count}</b></div>)}</section></div><h3 className="section-heading">Latest complaints</h3><IssueList issues={issues.slice(0,6)}/><>{user.role === 'admin' && <><div className="section-heading"><h2>Team administration</h2><p className="muted">Only administrators can create and manage officer and worker accounts.</p></div><OfficerManagement/><WorkerManagement/></>}</></>}
// function PageTitle({eyebrow,title,sub,action}){return <div className="page-title"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{sub}</p></div>{action}</div>}
// function Stats({items}){return <div className="stats-grid">{items.map(([label,value])=><div className="stat-card" key={label}><span>{label}</span><b>{value}</b></div>)}</div>}
// function IssueList({issues}){if(!issues.length)return <div className="empty panel"><div className="empty-icon">⌁</div><h3>No complaints yet</h3><p>When reports are submitted or assigned, they will appear here.</p></div>;return <div className="issue-list">{issues.map(x=><Link to={`/issues/${x._id}`} className="issue-row panel" key={x._id}><div className="issue-icon">{({Roads:'⌁',Sanitation:'♧',Streetlight:'☼','Water Supply':'≈',Drainage:'⌇'})[x.category]||'⌖'}</div><div className="issue-info"><div className="issue-meta"><span>{x.category}</span><span>·</span><span>{new Date(x.createdAt).toLocaleDateString()}</span></div><b>{x.title}</b><small>{x.address||'Location added on map'}</small></div><div className="issue-right"><span className={`status status-${x.status}`}>{statusLabel(x.status)}</span><span className={`priority priority-${x.priority}`}>{x.priority} priority</span></div><span className="arrow">→</span></Link>)}</div>}
// function Issues(){const [issues,setIssues]=useState([]),[status,setStatus]=useState('');const load=()=>api.get('/issues',{params:status?{status}:{}}).then(r=>setIssues(r.data)).catch(()=>{});useEffect(()=>{load()},[status]);return <><PageTitle eyebrow="COMPLAINT REGISTER" title="All your reports." sub="Search through the complaints available to your account."/><div className="filter-row"><label>Filter by status <select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{['submitted','under_review','assigned','in_progress','resolved','rejected'].map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label></div><IssueList issues={issues}/></>}
// function MapPicker({position,setPosition}){function Clicker(){useMapEvents({click(e){setPosition([e.latlng.lat,e.latlng.lng])}});return null}return <MapContainer center={position} zoom={13} style={{height:270,width:'100%',borderRadius:14}}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><Clicker/><Marker position={position}/></MapContainer>}
// function NewIssue(){const nav=useNavigate();const [form,setForm]=useState({title:'',description:'',category:'Roads',address:''}),[position,setPosition]=useState([27.4924,77.6737]),[photo,setPhoto]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{const data=new FormData();Object.entries(form).forEach(([k,v])=>data.append(k,v));data.append('latitude',position[0]);data.append('longitude',position[1]);if(photo)data.append('photo',photo);const r=await api.post('/issues',data);nav(`/issues/${r.data._id}`)}catch(err){setError(err.response?.data?.message||'Could not submit complaint')}finally{setBusy(false)}};const locate=()=>navigator.geolocation?.getCurrentPosition(p=>setPosition([p.coords.latitude,p.coords.longitude]),()=>setError('Location permission unavailable. Click the map to select a location.'));return <><PageTitle eyebrow="NEW REPORT" title="Tell us what needs fixing." sub="Clear details and an accurate location help the right team respond faster."/><form className="panel issue-form" onSubmit={submit}><div className="form-grid"><Field label="Issue title"><input required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Pothole outside the community park"/></Field><Field label="Category"><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['Roads','Sanitation','Streetlight','Water Supply','Drainage','Public Safety','Other'].map(c=><option key={c}>{c}</option>)}</select></Field></div><Field label="Description"><textarea required rows="4" maxLength="3000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe the issue, how long it has been present and who is affected…"/></Field><AIHelper form={form} setForm={setForm}/><Field label="Address or landmark (optional)"><input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="Street, area, nearby landmark"/></Field><div className="map-heading"><div><b>Pin the issue location</b><small>Click anywhere on the map to move the pin.</small></div><button type="button" className="btn btn-outline btn-small" onClick={locate}>◎ Use my location</button></div><MapPicker position={position} setPosition={setPosition}/><small className="muted">Coordinates: {position[0].toFixed(5)}, {position[1].toFixed(5)}</small><DuplicateChecker form={form} position={position}/><Field label="Photograph (JPG, PNG or WEBP · max 5 MB)"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files[0])}/></Field>{error&&<div className="alert">{error}</div>}<button className="btn btn-primary" disabled={busy}>{busy?'Submitting…':'Submit complaint →'}</button></form></>}

// function IssueDetail(){const {id}=useParams(),{user}=useAuth(),nav=useNavigate();const [issue,setIssue]=useState(null),[workers,setWorkers]=useState([]),[workerId,setWorkerId]=useState(''),[priority,setPriority]=useState('medium'),[note,setNote]=useState(''),[status,setStatus]=useState('in_progress'),[photo,setPhoto]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
//  const load=()=>api.get(`/issues/${id}`).then(r=>{setIssue(r.data);setPriority(r.data.priority)}).catch(e=>setError(e.response?.data?.message||'Unable to load complaint'));
//  useEffect(()=>{load();if(['officer','admin'].includes(user.role))api.get('/users/workers').then(r=>setWorkers(r.data)).catch(()=>{});const t=setInterval(load,10000);return()=>clearInterval(t)},[id]);
//  if(!issue)return <div className="loading">{error||'Loading complaint…'}</div>;
//  const update=async path=>{setBusy(true);setError('');try{await path();await load()}catch(e){setError(e.response?.data?.message||'Action failed')}finally{setBusy(false)}};
//  const review=()=>update(()=>api.patch(`/issues/${id}/review`,{priority,decision:'verify',note:note||'Reviewed by officer'}));
//  const assign=()=>update(()=>api.patch(`/issues/${id}/assign`,{workerId}));
//  const changeStatus=()=>update(()=>{const d=new FormData();d.append('status',status);d.append('note',note);if(photo)d.append('resolutionPhoto',photo);return api.patch(`/issues/${id}/status`,d)});
//  const canManage=['officer','admin'].includes(user.role), canWork=user.role==='worker'&&String(issue.assignedTo?._id)===String(user.id);
//  return <><button className="back-link" onClick={()=>nav(-1)}>← Back</button><div className="detail-head"><div><span className="eyebrow">COMPLAINT #{issue._id.slice(-6).toUpperCase()}</span><h1>{issue.title}</h1><p>{issue.category} · Reported {moneyDate(issue.createdAt)}</p></div><span className={`status status-${issue.status}`}>{statusLabel(issue.status)}</span></div>{error&&<div className="alert">{error}</div>}<div className="detail-grid"><div className="detail-main"><section className="panel"><div className="section-top"><h3>Issue details</h3><span className={`priority priority-${issue.priority}`}>{issue.priority} priority</span></div><p>{issue.description}</p>{issue.photo&&<img className="issue-photo" src={issue.photo} alt="Reported issue"/>}<div className="detail-facts"><div><small>Location</small><b>{issue.address||'Map location selected'}</b></div><div><small>Reported by</small><b>{issue.citizen?.name||'Citizen'}</b></div><div><small>Assigned worker</small><b>{issue.assignedTo?.name||'Not assigned'}</b></div></div><div className="map-heading"><b>Reported location</b><small>{issue.location?.coordinates?.[1]?.toFixed(5)}, {issue.location?.coordinates?.[0]?.toFixed(5)}</small></div><MapContainer center={[issue.location.coordinates[1],issue.location.coordinates[0]]} zoom={15} style={{height:240,width:'100%',borderRadius:14}}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><Marker position={[issue.location.coordinates[1],issue.location.coordinates[0]]}/></MapContainer></section>{issue.resolutionPhoto&&<section className="panel"><h3>Resolution evidence</h3><img className="issue-photo" src={issue.resolutionPhoto} alt="Resolution evidence"/><p>{issue.resolutionNote}</p></section>}</div><aside className="detail-side"><section className="panel"><h3>Activity timeline</h3><div className="timeline">{issue.timeline?.map((ev,i)=><div className="timeline-item" key={i}><span className="timeline-dot"/><div><b>{statusLabel(ev.status)}</b><p>{ev.message}</p><small>{ev.by?.name||'CivicGrid'} · {moneyDate(ev.at)}</small></div></div>)}</div></section>{(canManage||canWork)&&issue.status!=='resolved'&&issue.status!=='rejected'&&<section className="panel action-panel"><h3>Manage complaint</h3>{canManage&&<><Field label="Priority"><select value={priority} onChange={e=>setPriority(e.target.value)}>{['low','medium','high','critical'].map(x=><option value={x}>{x}</option>)}</select></Field><Field label="Officer note (optional)"><textarea rows="2" value={note} onChange={e=>setNote(e.target.value)}/></Field><button className="btn btn-outline full" disabled={busy} onClick={review}>Save review</button><Field label="Assign to field worker"><select value={workerId} onChange={e=>setWorkerId(e.target.value)}><option value="">Choose worker</option>{workers.map(w=><option value={w._id}>{w.name} · {w.department}</option>)}</select></Field><button className="btn btn-primary full" disabled={busy||!workerId} onClick={assign}>Assign complaint</button></>}{(canWork||canManage)&&<><div className="divider"/><Field label="Update work status"><select value={status} onChange={e=>setStatus(e.target.value)}><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></Field><Field label="Work note"><textarea rows="3" value={note} onChange={e=>setNote(e.target.value)} placeholder="Describe the work completed…"/></Field><Field label="Resolution photo (optional)"><input type="file" accept="image/*" onChange={e=>setPhoto(e.target.files[0])}/></Field><button className="btn btn-primary full" disabled={busy} onClick={changeStatus}>{busy?'Saving…':'Update status'}</button></>}</section>}</aside></div>{user.role==='citizen'&&issue.status==='resolved'&&<FeedbackForm issue={issue}/>}</>}

//  export default App;
import React, { createContext, useContext, useEffect, useState } from 'react';
import './App.css';
import { Routes, Route, Navigate, Link, useNavigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from './api';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import AdvancedFeatures, { AIHelper, DuplicateChecker, FeedbackForm } from './components/AdvancedFeatures.jsx';
import WorkerManagement from './components/WorkerManagement.jsx';
import OfficerManagement from './components/OfficerManagement.jsx';

const AuthCtx = createContext(null);
const useAuth = () => useContext(AuthCtx);
const moneyDate = d => new Date(d).toLocaleString();
const statusLabel = s => (s || '').replace('_',' ').replace(/\b\w/g, c=>c.toUpperCase());
function App(){
  const [user,setUser]=useState(null), [loading,setLoading]=useState(true);
  useEffect(()=>{ api.get('/auth/me').then(r=>setUser(r.data.user)).catch(()=>{}).finally(()=>setLoading(false)); },[]);
  const login = data => { localStorage.setItem('civicgrid_token',data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('civicgrid_token'); setUser(null); };
  if(loading) return <div className="loading">Loading CivicGrid…</div>;
  return <AuthCtx.Provider value={{user,login,logout}}>
    <div className="app-shell"><Header/>
      <main className="container"><Routes>
        <Route path="/" element={user?<Dashboard/>:<Landing/>}/>
        <Route path="/login" element={user?<Navigate to="/"/>:<AuthPage/>}/>
        <Route path="/register" element={user?<Navigate to="/"/>:<AuthPage register/>}/>
        <Route path="/new" element={<Guard><NewIssue/></Guard>}/>
        <Route path="/issues" element={<Guard><Issues/></Guard>}/>
        <Route path="/issues/:id" element={<Guard><IssueDetail/></Guard>}/><Route path="/advanced" element={<Guard><AdvancedFeatures/></Guard>}/>
        <Route path="*" element={<Navigate to="/"/>}/>
      </Routes></main>
      <footer>© {new Date().getFullYear()} CivicGrid · Connecting citizens with local authorities</footer>
    </div>
  </AuthCtx.Provider>;
}
function Header(){ const {user,logout}=useAuth(); return <header className="topbar"><Link className="brand" to="/"> <span className="brand-mark">CG</span><span>CivicGrid<small>COMMUNITY ACTION, TRACKED</small></span></Link><nav>{user?<><Link to="/">Dashboard</Link><Link to="/issues">Complaints</Link><Link to="/advanced">Advanced</Link>{user.role==='citizen'&&<Link className="nav-cta" to="/new">+ Report issue</Link>}<span className="user-chip">{user.name.split(' ')[0]} · {user.role}</span><button className="btn btn-ghost" onClick={logout}>Logout</button></>:<><Link to="/login">Login</Link><Link className="nav-cta" to="/register">Get started</Link></>}</nav></header> }
function Guard({children}){const {user}=useAuth();return user?children:<Navigate to="/login"/>}
//function Landing(){return <section className="hero"><div className="hero-copy"><span className="eyebrow">A BETTER WAY TO FIX YOUR NEIGHBOURHOOD</span><h1>Small reports.<br/><em>Meaningful change.</em></h1><p>Report potholes, overflowing bins, broken streetlights and other civic issues. Follow every update until the work is done.</p><div className="hero-actions"><Link className="btn btn-primary" to="/register">Report an issue <span>→</span></Link><Link className="btn btn-outline" to="/login">Sign in</Link></div><div className="hero-points"><span>✓ Location-aware reporting</span><span>✓ Transparent tracking</span><span>✓ Accountable action</span></div></div><div className="hero-art"><div className="art-card card-main"><div className="art-top"><span className="live-dot"></span> COMMUNITY UPDATE <span className="art-time">JUST NOW</span></div><div className="mini-map"><div className="road road-a"></div><div className="road road-b"></div><div className="road road-c"></div><span className="map-pin">●</span><span className="map-label">Reported nearby</span></div><div className="art-bottom"><div><b>Streetlight repair</b><small>Assigned to field team</small></div><span className="pill pill-blue">In progress</span></div></div><div className="floating-note"><span>✓</span><div><b>Issue resolved</b><small>Community notified</small></div></div></div></section>}


function Landing() {
  const categories = [
    { icon: '🛣️', title: 'Roads & Potholes', desc: 'Report damaged roads and unsafe streets.' },
    { icon: '💡', title: 'Streetlights', desc: 'Report broken or non-working streetlights.' },
    { icon: '🗑️', title: 'Waste Management', desc: 'Help keep your neighbourhood clean.' },
    { icon: '💧', title: 'Water Supply', desc: 'Report water leaks and supply problems.' },
    { icon: '🚰', title: 'Drainage', desc: 'Report blocked drains and waterlogging.' },
    { icon: '🏙️', title: 'Other Civic Issues', desc: 'Bring other community problems to attention.' }
  ];

  const steps = [
    { number: '01', title: 'Report an issue', desc: 'Submit a complaint with its location and details.' },
    { number: '02', title: 'Get assigned', desc: 'The concerned authority reviews and assigns the work.' },
    { number: '03', title: 'Track progress', desc: 'Follow updates as the field team works.' },
    { number: '04', title: 'See the change', desc: 'Get notified when the issue is resolved.' }
  ];

  return (
    <div className="landing-page">
      <section className="hero landing-hero">
        <div className="hero-copy">
          <span className="eyebrow">A BETTER WAY TO FIX YOUR NEIGHBOURHOOD</span>
          <h1>
            Small reports.<br />
            <em>Meaningful change.</em>
          </h1>
          <p>
            Your voice can make your neighbourhood better.
            Report potholes, overflowing bins, broken streetlights
            and other civic issues. Track every update until the
            work is done.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/register">
              Report an issue <span>→</span>
            </Link>
            <Link className="btn btn-outline" to="/login">
              Sign in
            </Link>
          </div>
          <div className="hero-points">
            <span>✓ Easy reporting</span>
            <span>✓ Transparent tracking</span>
            <span>✓ Accountable action</span>
          </div>
        </div>

        <div className="hero-art">
          <div className="landing-visual-card">
            <div className="visual-top">
              <span><i /> COMMUNITY ACTION</span>
              <span>LIVE TRACKING</span>
            </div>
            <div className="visual-city">
              <div className="city-building building-one">🏢</div>
              <div className="city-building building-two">🏬</div>
              <div className="city-building building-three">🏠</div>
              <div className="city-road">
                <span className="city-pin">📍</span>
              </div>
            </div>
            <div className="visual-update">
              <span className="update-check">✓</span>
              <div>
                <b>Community report received</b>
                <small>Your complaint is ready to be tracked.</small>
              </div>
            </div>
          </div>
          <div className="floating-note">
            <span>✓</span>
            <div>
              <b>Stay informed</b>
              <small>Follow every update</small>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-intro">
        <span className="eyebrow">ONE COMMUNITY. ONE PLATFORM.</span>
        <h2>Better neighbourhoods start with <em>you.</em></h2>
        <p>
          CivicGrid connects citizens with local authorities to make
          civic issue reporting and resolution more transparent.
        </p>
      </section>

      <section className="landing-categories">
        <div className="landing-section-heading">
          <div>
            <span className="eyebrow">WHAT CAN YOU REPORT?</span>
            <h2>Every issue deserves attention.</h2>
          </div>
          <Link to="/register" className="landing-text-link">
            Report an issue →
          </Link>
        </div>

        <div className="landing-category-grid">
          {categories.map(item => (
            <div className="landing-category-card" key={item.title}>
              <div className="category-icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <Link to="/register">Report now →</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-process">
        <div className="landing-section-heading">
          <div>
            <span className="eyebrow">HOW CIVICGRID WORKS</span>
            <h2>From report to resolution.</h2>
          </div>
        </div>
        <div className="landing-steps">
          {steps.map(step => (
            <div className="landing-step" key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-cta">
        <span className="eyebrow">YOUR COMMUNITY NEEDS YOUR VOICE</span>
        <h2>See a problem? Be part of the solution.</h2>
        <p>
          Join CivicGrid and help build cleaner, safer and better
          neighbourhoods.
        </p>
        <Link to="/register" className="btn btn-primary">
          Get started today →
        </Link>
      </section>
    </div>
  );
}



function AuthPage({register=false}){const {login}=useAuth(),nav=useNavigate();const [form,setForm]=useState({name:'',email:'',password:'',phone:''}),[error,setError]=useState(''),[busy,setBusy]=useState(false);const change=e=>setForm({...form,[e.target.name]:e.target.value});const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{const r=await api.post(register?'/auth/register':'/auth/login',form);login(r.data);nav('/')}catch(err){setError(err.response?.data?.message||'Something went wrong')}finally{setBusy(false)}};return <div className="auth-wrap"><div className="auth-aside"><span className="eyebrow">CIVICGRID ACCESS</span><h2>{register?'Your neighbourhood. Your voice.':'Welcome back.'}</h2><p>{register?'Create a citizen account to report issues and follow their progress.':'Sign in to follow reports, manage assignments or oversee civic services.'}</p></div><form className="panel auth-form" onSubmit={submit}><h2>{register?'Create your account':'Sign in'}</h2><p className="muted">{register?'It takes less than a minute.':'Use your CivicGrid credentials.'}</p>{register&&<Field label="Full name"><input name="name" value={form.name} onChange={change} required placeholder="Your name"/></Field>}<Field label="Email address"><input name="email" type="email" value={form.email} onChange={change} required placeholder="you@example.com"/></Field>{register&&<Field label="Phone (optional)"><input name="phone" value={form.phone} onChange={change} placeholder="Phone number"/></Field>}<Field label="Password"><input name="password" type="password" value={form.password} onChange={change} minLength="8" required placeholder="At least 8 characters"/></Field>{error&&<div className="alert">{error}</div>}<button className="btn btn-primary full" disabled={busy}>{busy?'Please wait…':register?'Create account':'Sign in'}</button><p className="form-switch">{register?'Already registered?':'New to CivicGrid?'} <Link to={register?'/login':'/register'}>{register?'Sign in':'Create an account'}</Link></p></form></div>}
function Field({label,children}){return <label className="field"><span>{label}</span>{children}</label>}
function Dashboard(){const {user}=useAuth();return user.role==='citizen'?<CitizenHome/>:user.role==='worker'?<WorkerHome/>:<AdminHome/>}
function CitizenHome(){const [issues,setIssues]=useState([]);useEffect(()=>{load();const t=setInterval(load,12000);return()=>clearInterval(t)},[]);async function load(){try{setIssues((await api.get('/issues')).data)}catch{}}const resolved=issues.filter(x=>x.status==='resolved').length;return <><PageTitle eyebrow="CITIZEN DASHBOARD" title="Your community, in view." sub="Track the issues you have reported and stay informed at every step." action={<Link className="btn btn-primary" to="/new">＋ Report an issue</Link>}/><Stats items={ [['My reports',issues.length],['In progress',issues.filter(x=>['assigned','in_progress','under_review'].includes(x.status)).length],['Resolved',resolved]] }/><h3 className="section-heading">Recent reports</h3><IssueList issues={issues.slice(0,5)}/></>}
function WorkerHome(){const [issues,setIssues]=useState([]);const load=()=>api.get('/issues').then(r=>setIssues(r.data)).catch(()=>{});useEffect(()=>{load();const t=setInterval(load,10000);return()=>clearInterval(t)},[]);return <><PageTitle eyebrow="FIELD OPERATIONS" title="Your assigned work." sub="Update progress from the field and attach evidence when a job is complete."/><Stats items={ [['Assigned',issues.filter(x=>x.status==='assigned').length],['In progress',issues.filter(x=>x.status==='in_progress').length],['Resolved',issues.filter(x=>x.status==='resolved').length]] }/><IssueList issues={issues}/></>}
function AdminHome(){const {user}=useAuth();const [stats,setStats]=useState(null),[issues,setIssues]=useState([]);const load=()=>Promise.all([api.get('/dashboard/stats'),api.get('/issues')]).then(([a,b])=>{setStats(a.data);setIssues(b.data)}).catch(()=>{});useEffect(()=>{load();const t=setInterval(load,15000);return()=>clearInterval(t)},[]);return <><PageTitle eyebrow="OPERATIONS OVERVIEW" title="Civic services, at a glance." sub="Monitor incoming reports, resolution performance and work across departments."/><Stats items={ [['Total complaints',stats?.total??'—'],['Open complaints',stats?.open??'—'],['Resolved',stats?.resolved??'—'],['Registered users',stats?.users??'—']] }/><div className="two-col"><section className="panel"><h3>Complaint status</h3>{Object.entries(stats?.byStatus||{}).map(([k,v])=><div className="bar-row" key={k}><span>{statusLabel(k)}</span><div className="bar-track"><i style={{width:`${stats.total?100*v/stats.total:0}%`}}/></div><b>{v}</b></div>)}</section><section className="panel"><h3>By category</h3>{(stats?.byCategory||[]).map(x=><div className="bar-row" key={x._id}><span>{x._id}</span><div className="bar-track"><i style={{width:`${stats.total?100*x.count/stats.total:0}%`}}/></div><b>{x.count}</b></div>)}</section></div><h3 className="section-heading">Latest complaints</h3><IssueList issues={issues.slice(0,6)}/><>{user.role === 'admin' && <><div className="section-heading"><h2>Team administration</h2><p className="muted">Only administrators can create and manage officer and worker accounts.</p></div><OfficerManagement/><WorkerManagement/></>}</></>}
function PageTitle({eyebrow,title,sub,action}){return <div className="page-title"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{sub}</p></div>{action}</div>}
function Stats({items}){return <div className="stats-grid">{items.map(([label,value])=><div className="stat-card" key={label}><span>{label}</span><b>{value}</b></div>)}</div>}
function IssueList({issues}){if(!issues.length)return <div className="empty panel"><div className="empty-icon">⌁</div><h3>No complaints yet</h3><p>When reports are submitted or assigned, they will appear here.</p></div>;return <div className="issue-list">{issues.map(x=><Link to={`/issues/${x._id}`} className="issue-row panel" key={x._id}><div className="issue-icon">{({Roads:'⌁',Sanitation:'♧',Streetlight:'☼','Water Supply':'≈',Drainage:'⌇'})[x.category]||'⌖'}</div><div className="issue-info"><div className="issue-meta"><span>{x.category}</span><span>·</span><span>{new Date(x.createdAt).toLocaleDateString()}</span></div><b>{x.title}</b><small>{x.address||'Location added on map'}</small></div><div className="issue-right"><span className={`status status-${x.status}`}>{statusLabel(x.status)}</span><span className={`priority priority-${x.priority}`}>{x.priority} priority</span></div><span className="arrow">→</span></Link>)}</div>}
function Issues(){const [issues,setIssues]=useState([]),[status,setStatus]=useState('');const load=()=>api.get('/issues',{params:status?{status}:{}}).then(r=>setIssues(r.data)).catch(()=>{});useEffect(()=>{load()},[status]);return <><PageTitle eyebrow="COMPLAINT REGISTER" title="All your reports." sub="Search through the complaints available to your account."/><div className="filter-row"><label>Filter by status <select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{['submitted','under_review','assigned','in_progress','resolved','rejected'].map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label></div><IssueList issues={issues}/></>}
function MapPicker({position,setPosition}){function Clicker(){useMapEvents({click(e){setPosition([e.latlng.lat,e.latlng.lng])}});return null}return <MapContainer center={position} zoom={13} style={{height:270,width:'100%',borderRadius:14}}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><Clicker/><Marker position={position}/></MapContainer>}
function NewIssue(){const nav=useNavigate();const [form,setForm]=useState({title:'',description:'',category:'Roads',address:''}),[position,setPosition]=useState([27.4924,77.6737]),[photo,setPhoto]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{const data=new FormData();Object.entries(form).forEach(([k,v])=>data.append(k,v));data.append('latitude',position[0]);data.append('longitude',position[1]);if(photo)data.append('photo',photo);const r=await api.post('/issues',data);nav(`/issues/${r.data._id}`)}catch(err){setError(err.response?.data?.message||'Could not submit complaint')}finally{setBusy(false)}};const locate=()=>navigator.geolocation?.getCurrentPosition(p=>setPosition([p.coords.latitude,p.coords.longitude]),()=>setError('Location permission unavailable. Click the map to select a location.'));return <><PageTitle eyebrow="NEW REPORT" title="Tell us what needs fixing." sub="Clear details and an accurate location help the right team respond faster."/><form className="panel issue-form" onSubmit={submit}><div className="form-grid"><Field label="Issue title"><input required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Pothole outside the community park"/></Field><Field label="Category"><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['Roads','Sanitation','Streetlight','Water Supply','Drainage','Public Safety','Other'].map(c=><option key={c}>{c}</option>)}</select></Field></div><Field label="Description"><textarea required rows="4" maxLength="3000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe the issue, how long it has been present and who is affected…"/></Field><AIHelper form={form} setForm={setForm}/><Field label="Address or landmark (optional)"><input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="Street, area, nearby landmark"/></Field><div className="map-heading"><div><b>Pin the issue location</b><small>Click anywhere on the map to move the pin.</small></div><button type="button" className="btn btn-outline btn-small" onClick={locate}>◎ Use my location</button></div><MapPicker position={position} setPosition={setPosition}/><small className="muted">Coordinates: {position[0].toFixed(5)}, {position[1].toFixed(5)}</small><DuplicateChecker form={form} position={position}/><Field label="Photograph (JPG, PNG or WEBP · max 5 MB)"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files[0])}/></Field>{error&&<div className="alert">{error}</div>}<button className="btn btn-primary" disabled={busy}>{busy?'Submitting…':'Submit complaint →'}</button></form></>}

function IssueDetail(){const {id}=useParams(),{user}=useAuth(),nav=useNavigate();const [issue,setIssue]=useState(null),[workers,setWorkers]=useState([]),[workerId,setWorkerId]=useState(''),[priority,setPriority]=useState('medium'),[note,setNote]=useState(''),[status,setStatus]=useState('in_progress'),[photo,setPhoto]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const load=()=>api.get(`/issues/${id}`).then(r=>{setIssue(r.data);setPriority(r.data.priority)}).catch(e=>setError(e.response?.data?.message||'Unable to load complaint'));
 useEffect(()=>{load();if(['officer','admin'].includes(user.role))api.get('/users/workers').then(r=>setWorkers(r.data)).catch(()=>{});const t=setInterval(load,10000);return()=>clearInterval(t)},[id]);
 if(!issue)return <div className="loading">{error||'Loading complaint…'}</div>;
 const update=async path=>{setBusy(true);setError('');try{await path();await load()}catch(e){setError(e.response?.data?.message||'Action failed')}finally{setBusy(false)}};
 const review=()=>update(()=>api.patch(`/issues/${id}/review`,{priority,decision:'verify',note:note||'Reviewed by officer'}));
 const assign=()=>update(()=>api.patch(`/issues/${id}/assign`,{workerId}));
 const changeStatus=()=>update(()=>{const d=new FormData();d.append('status',status);d.append('note',note);if(photo)d.append('resolutionPhoto',photo);return api.patch(`/issues/${id}/status`,d)});
 const canManage=['officer','admin'].includes(user.role), canWork=user.role==='worker'&&String(issue.assignedTo?._id)===String(user.id);
 return <><button className="back-link" onClick={()=>nav(-1)}>← Back</button><div className="detail-head"><div><span className="eyebrow">COMPLAINT #{issue._id.slice(-6).toUpperCase()}</span><h1>{issue.title}</h1><p>{issue.category} · Reported {moneyDate(issue.createdAt)}</p></div><span className={`status status-${issue.status}`}>{statusLabel(issue.status)}</span></div>{error&&<div className="alert">{error}</div>}<div className="detail-grid"><div className="detail-main"><section className="panel"><div className="section-top"><h3>Issue details</h3><span className={`priority priority-${issue.priority}`}>{issue.priority} priority</span></div><p>{issue.description}</p>{issue.photo&&<img className="issue-photo" src={issue.photo} alt="Reported issue"/>}<div className="detail-facts"><div><small>Location</small><b>{issue.address||'Map location selected'}</b></div><div><small>Reported by</small><b>{issue.citizen?.name||'Citizen'}</b></div><div><small>Assigned worker</small><b>{issue.assignedTo?.name||'Not assigned'}</b></div></div><div className="map-heading"><b>Reported location</b><small>{issue.location?.coordinates?.[1]?.toFixed(5)}, {issue.location?.coordinates?.[0]?.toFixed(5)}</small></div><MapContainer center={[issue.location.coordinates[1],issue.location.coordinates[0]]} zoom={15} style={{height:240,width:'100%',borderRadius:14}}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><Marker position={[issue.location.coordinates[1],issue.location.coordinates[0]]}/></MapContainer></section>{issue.resolutionPhoto&&<section className="panel"><h3>Resolution evidence</h3><img className="issue-photo" src={issue.resolutionPhoto} alt="Resolution evidence"/><p>{issue.resolutionNote}</p></section>}</div><aside className="detail-side"><section className="panel"><h3>Activity timeline</h3><div className="timeline">{issue.timeline?.map((ev,i)=><div className="timeline-item" key={i}><span className="timeline-dot"/><div><b>{statusLabel(ev.status)}</b><p>{ev.message}</p><small>{ev.by?.name||'CivicGrid'} · {moneyDate(ev.at)}</small></div></div>)}</div></section>{(canManage||canWork)&&issue.status!=='resolved'&&issue.status!=='rejected'&&<section className="panel action-panel"><h3>Manage complaint</h3>{canManage&&<><Field label="Priority"><select value={priority} onChange={e=>setPriority(e.target.value)}>{['low','medium','high','critical'].map(x=><option value={x}>{x}</option>)}</select></Field><Field label="Officer note (optional)"><textarea rows="2" value={note} onChange={e=>setNote(e.target.value)}/></Field><button className="btn btn-outline full" disabled={busy} onClick={review}>Save review</button><Field label="Assign to field worker"><select value={workerId} onChange={e=>setWorkerId(e.target.value)}><option value="">Choose worker</option>{workers.map(w=><option value={w._id}>{w.name} · {w.department}</option>)}</select></Field><button className="btn btn-primary full" disabled={busy||!workerId} onClick={assign}>Assign complaint</button></>}{(canWork||canManage)&&<><div className="divider"/><Field label="Update work status"><select value={status} onChange={e=>setStatus(e.target.value)}><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></Field><Field label="Work note"><textarea rows="3" value={note} onChange={e=>setNote(e.target.value)} placeholder="Describe the work completed…"/></Field><Field label="Resolution photo (optional)"><input type="file" accept="image/*" onChange={e=>setPhoto(e.target.files[0])}/></Field><button className="btn btn-primary full" disabled={busy} onClick={changeStatus}>{busy?'Saving…':'Update status'}</button></>}</section>}</aside></div>{user.role==='citizen'&&issue.status==='resolved'&&<FeedbackForm issue={issue}/>}</>}

 export default App;