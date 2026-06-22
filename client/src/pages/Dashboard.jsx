import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getJobs } from '../services/api';
import axios from 'axios';
import Navbar from '../components/Navbar';
import './Dashboard.css';

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [github, setGithub] = useState(null);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    fetchJobs();
    fetchGithub();
  }, []);

  const fetchJobs = async () => { try { const r = await getJobs(); setJobs(r.data); } catch(e){} };
  const fetchGithub = async () => {
    try {
      const token = localStorage.getItem('token');
      const r = await axios.get('http://localhost:5000/api/github/data', { headers: { Authorization: `Bearer ${token}` } });
      setGithub(r.data);
    } catch(e) {}
  };

  const cnt = (s) => jobs.filter(j => j.status === s).length;
  const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

  const langColors = { JavaScript:'#f59e0b',TypeScript:'#3b82f6',Python:'#8b5cf6',CSS:'#ec4899',HTML:'#ef4444',Go:'#06b6d4',Rust:'#f97316' };
  const topLangs = github?.top_languages?.slice(0,5) || [];
  const totalL = topLangs.reduce((s,l) => s+l.count, 0);

  const statuses = [
    { label:'Applied',   count: cnt('applied'),   cls:'badge-applied',   bar: 'var(--navy)' },
    { label:'Interview', count: cnt('interview'), cls:'badge-interview', bar: 'var(--yellow)' },
    { label:'Offered',   count: cnt('offered'),   cls:'badge-offered',   bar: 'var(--green)' },
    { label:'Rejected',  count: cnt('rejected'),  cls:'badge-rejected',  bar: 'var(--red)' },
  ];

  return (
    <div className="page">
      <Navbar />
      <div className="dash-wrap">
        <div className="dash-header">
          <div><p className="dash-greet">{greeting()}</p><h1 className="dash-name">{user?.name}</h1></div>
          <button onClick={() => navigate('/add-job')} className="btn btn-primary">+ Add Application</button>
        </div>

        <div className="dash-stats">
          {[['Total', jobs.length, ''],['Applied', cnt('applied'),'stat-blue'],['Interview', cnt('interview'),'stat-yellow'],['Offered', cnt('offered'),'stat-green'],['Rejected', cnt('rejected'),'stat-red']].map(([l,v,c]) => (
            <div key={l} className={`dash-stat card ${c}`}>
              <span className="dash-stat-n">{v}</span>
              <span className="dash-stat-l">{l}</span>
            </div>
          ))}
        </div>

        <div className="dash-grid">
          <div className="dash-left">
            <div className="card">
              <div className="dash-card-hd"><span className="section-title">Recent Applications</span><Link to="/applications" className="dash-view-all">View all →</Link></div>
              {jobs.length === 0
                ? <div className="dash-empty"><p>No applications yet</p><button onClick={()=>navigate('/add-job')} className="btn btn-ghost" style={{marginTop:'12px',fontSize:'12px'}}>Add your first →</button></div>
                : jobs.slice(0,6).map(job => (
                  <div key={job.id} className="dash-job-row" onClick={() => navigate(`/job/${job.id}`)}>
                    <div><p className="dash-job-role">{job.role}</p><p className="dash-job-co">{job.company}</p></div>
                    <div className="dash-job-right">
                      {job.ai_match != null && <span className="dash-match">{job.ai_match}%</span>}
                      <span className={`badge badge-${job.status}`}>{job.status}</span>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>

          <div className="dash-right">
            <div className="card">
              <span className="section-title">Status Breakdown</span>
              <div className="dash-breakdown">
                {statuses.map(s => (
                  <div key={s.label} className="dash-br-row">
                    <span className={`badge ${s.cls}`} style={{width:'76px',justifyContent:'center'}}>{s.label}</span>
                    <div className="dash-bar-bg"><div className="dash-bar-fill" style={{width: jobs.length ? `${(s.count/jobs.length)*100}%`:'0%', background: s.bar}} /></div>
                    <span className="dash-bar-n">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              {github ? (
                <>
                  <div className="dash-card-hd"><span className="section-title">GitHub</span><a href={github.profile_url} target="_blank" rel="noreferrer" className="dash-view-all">@{github.username} →</a></div>
                  <div className="dash-gh-stats">
                    {[['Repos',github.public_repos],['Followers',github.followers],['Stars',github.total_stars]].map(([l,v]) => (
                      <div key={l} className="dash-gh-stat"><span className="dash-gh-n">{v}</span><span className="dash-gh-l">{l}</span></div>
                    ))}
                  </div>
                  {topLangs.length > 0 && (
                    <div className="dash-langs">
                      <p className="section-title" style={{marginBottom:'10px'}}>Languages</p>
                      {topLangs.map(({lang,count}) => (
                        <div key={lang} className="dash-lang-row">
                          <span className="dash-lang-dot" style={{background: langColors[lang]||'var(--muted)'}} />
                          <span className="dash-lang-name">{lang}</span>
                          <div className="dash-bar-bg"><div className="dash-bar-fill" style={{width:`${(count/totalL)*100}%`, background: langColors[lang]||'var(--muted)'}} /></div>
                          <span className="dash-bar-n">{count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {github.top_repos?.slice(0,3).map(r => (
                    <a key={r.name} href={r.url} target="_blank" rel="noreferrer" className="dash-repo-row">
                      <span className="dash-repo-name">{r.name}</span>
                      <div style={{display:'flex',gap:'8px',alignItems:'center'}}>
                        {r.language && <span className="dash-repo-lang">{r.language}</span>}
                        {r.stars > 0 && <span style={{fontSize:'11px',color:'var(--text-3)'}}>⭐ {r.stars}</span>}
                      </div>
                    </a>
                  ))}
                </>
              ) : (
                <>
                  <span className="section-title">GitHub</span>
                  <p style={{color:'var(--text-3)',fontSize:'13px',margin:'12px 0'}}>Connect your GitHub to see repo stats here.</p>
                  <Link to="/settings" className="btn btn-ghost" style={{fontSize:'12px'}}>Add GitHub URL →</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default Dashboard;
