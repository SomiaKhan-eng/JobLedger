import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProfile } from '../services/api';
import axios from 'axios';
import Navbar from '../components/Navbar';
import './Profile.css';

function Profile() {
  const [profile, setProfile] = useState(null);
  const [github, setGithub] = useState(null);
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState(null);
  useEffect(() => { fetchProfile(); }, []);
  const fetchProfile = async () => { try { const r = await getProfile(); setProfile(r.data); if(r.data.github) fetchGithub(); } catch(e){} };
  const fetchGithub = async () => {
    setGhLoading(true);
    try { const token = localStorage.getItem('token'); const r = await axios.get('http://localhost:5000/api/github/data',{headers:{Authorization:`Bearer ${token}`}}); setGithub(r.data); }
    catch(e) { setGhError(e.response?.data?.message||'Failed to load GitHub'); }
    setGhLoading(false);
  };
  const langColors = {JavaScript:'#f59e0b',TypeScript:'#3b82f6',Python:'#8b5cf6',CSS:'#ec4899',HTML:'#ef4444',Go:'#06b6d4',Rust:'#f97316',Ruby:'#dc2626'};
  if (!profile) return <div className="loading">Loading...</div>;
  return (
    <div className="page">
      <Navbar />
      <div className="pro-wrap">
        <div className="pro-hero card">
          <div className="pro-avatar-wrap">
            {github?.avatar_url ? <img src={github.avatar_url} alt="avatar" className="pro-avatar-img" /> : <div className="pro-avatar-letter">{profile.name?.charAt(0)?.toUpperCase()}</div>}
          </div>
          <div className="pro-hero-info">
            <h1 className="pro-hero-name">{profile.name}</h1>
            <p className="pro-hero-email">{profile.email}</p>
            {github?.bio && <p className="pro-hero-bio">{github.bio}</p>}
            <p className="pro-hero-since">Member since {new Date(profile.created_at).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</p>
          </div>
          <Link to="/settings" className="btn btn-ghost pro-edit-btn">Edit Profile</Link>
        </div>

        <div className="pro-grid">
          <div className="pro-col">
            <div className="card">
              <p className="section-title" style={{marginBottom:'16px'}}>CV</p>
              {profile.cv_url
                ? <div className="pro-cv-box"><span style={{fontSize:'20px'}}>📄</span><div><p style={{fontSize:'13px',fontWeight:'500',color:'var(--green)',marginBottom:'3px'}}>Uploaded ✓</p><a href={profile.cv_url} target="_blank" rel="noreferrer" style={{fontSize:'12px',color:'var(--text-3)',borderBottom:'1px solid var(--border)'}}>View CV →</a></div></div>
                : <div className="pro-cv-empty"><p>No CV uploaded</p><Link to="/settings" style={{fontSize:'12px',color:'var(--navy)'}}>Upload in Settings →</Link></div>
              }
            </div>

            <div className="card">
              <p className="section-title" style={{marginBottom:'14px'}}>Links</p>
              {profile.linkedin ? <a href={profile.linkedin} target="_blank" rel="noreferrer" className="pro-link-row">🔗 LinkedIn Profile</a> : <p className="pro-link-empty">No LinkedIn added</p>}
              {profile.github ? <a href={profile.github} target="_blank" rel="noreferrer" className="pro-link-row">GitHub Profile</a> : <p className="pro-link-empty">No GitHub added</p>}
            </div>

            {profile.github && (
              <div className="card">
                <p className="section-title" style={{marginBottom:'14px'}}>GitHub Stats</p>
                {ghLoading && <p style={{color:'var(--text-3)',fontSize:'13px'}}>Loading...</p>}
                {ghError && <p style={{color:'var(--red)',fontSize:'13px'}}>{ghError}</p>}
                {github && (
                  <>
                    <div className="pro-gh-stats">
                      {[['Repos',github.public_repos],['Followers',github.followers],['Stars',github.total_stars],['Following',github.following]].map(([l,v])=>(
                        <div key={l} className="pro-gh-stat"><span className="pro-gh-n">{v}</span><span className="pro-gh-l">{l}</span></div>
                      ))}
                    </div>
                    {github.top_languages?.length>0 && (
                      <div className="pro-langs">
                        <p className="section-title" style={{margin:'16px 0 10px'}}>Languages</p>
                        {github.top_languages.map(({lang,count})=>(
                          <div key={lang} className="pro-lang-row">
                            <span className="pro-lang-dot" style={{background:langColors[lang]||'var(--muted)'}} />
                            <span className="pro-lang-name">{lang}</span>
                            <span className="pro-lang-count">{count}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="pro-col">
            <div className="card">
              <p className="section-title" style={{marginBottom:'4px'}}>Personal Info</p>
              {[['Full Name',profile.name||'—'],['Email',profile.email],['LinkedIn',profile.linkedin],['GitHub',profile.github]].map(([label,val])=>(
                <div key={label} className="pro-info-row">
                  <span className="pro-info-label">{label}</span>
                  {val&&(val.startsWith?.('http'))
                    ? <a href={val} target="_blank" rel="noreferrer" className="pro-info-link">{val}</a>
                    : <span className="pro-info-val">{val||<span style={{color:'var(--text-4)',fontStyle:'italic'}}>Not added</span>}</span>
                  }
                </div>
              ))}
            </div>

            <div className="card">
              <p className="section-title" style={{marginBottom:'4px'}}>Account</p>
              <div className="pro-info-row"><span className="pro-info-label">Member Since</span><span className="pro-info-val">{new Date(profile.created_at).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</span></div>
              <div className="pro-info-row"><span className="pro-info-label">CV Status</span><span className={`badge ${profile.cv_url?'badge-offered':'badge-rejected'}`}>{profile.cv_url?'Uploaded':'Missing'}</span></div>
            </div>

            {github?.top_repos?.length>0 && (
              <div className="card">
                <p className="section-title" style={{marginBottom:'14px'}}>Top Repositories</p>
                {github.top_repos.map(repo=>(
                  <a key={repo.name} href={repo.url} target="_blank" rel="noreferrer" className="pro-repo-row">
                    <div className="pro-repo-top"><span className="pro-repo-name">{repo.name}</span><div style={{display:'flex',gap:'8px'}}>{repo.stars>0&&<span style={{fontSize:'11px',color:'var(--text-3)'}}>⭐ {repo.stars}</span>}{repo.forks>0&&<span style={{fontSize:'11px',color:'var(--text-3)'}}>🍴 {repo.forks}</span>}</div></div>
                    {repo.description&&<p className="pro-repo-desc">{repo.description}</p>}
                    {repo.language&&<div style={{display:'flex',alignItems:'center',gap:'6px',marginTop:'6px'}}><span style={{width:'8px',height:'8px',borderRadius:'50%',background:langColors[repo.language]||'var(--muted)',flexShrink:0}} /><span style={{fontSize:'11px',color:'var(--text-3)'}}>{repo.language}</span></div>}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export default Profile;
