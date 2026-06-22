import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getJobs, deleteJob } from '../services/api';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import './Applications.css';

function Applications() {
  const [jobs, setJobs] = useState([]);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();
  useEffect(() => { fetchJobs(); }, []);
  const fetchJobs = async () => { try { const r = await getJobs(); setJobs(r.data); } catch(e){} };
  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try { await deleteJob(id); toast.success('Deleted'); fetchJobs(); } catch { toast.error('Failed'); }
  };
  const filters = ['all','applied','interview','offered','rejected'];
  const filtered = filter === 'all' ? jobs : jobs.filter(j => j.status === filter);
  return (
    <div className="page">
      <Navbar />
      <div className="apps-wrap">
        <div className="apps-header">
          <div><h1 className="apps-title">Applications</h1><p className="apps-sub">{jobs.length} total · {filtered.length} shown</p></div>
          <button onClick={() => navigate('/add-job')} className="btn btn-primary">+ Add Job</button>
        </div>
        <div className="apps-filters">
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`apps-filter-btn ${filter===f?'apps-filter-active':''}`}>
              {f.charAt(0).toUpperCase()+f.slice(1)}
              <span className="apps-filter-count">{f==='all'?jobs.length:jobs.filter(j=>j.status===f).length}</span>
            </button>
          ))}
        </div>
        <div className="apps-table card" style={{padding:0}}>
          <div className="apps-thead">
            <span>Role</span><span>Company</span><span>Status</span><span>Deadline</span><span></span>
          </div>
          {filtered.length === 0
            ? <div className="apps-empty">No applications found.</div>
            : filtered.map(job => (
              <div key={job.id} className="apps-row">
                <span className="apps-role">{job.role}</span>
                <span className="apps-company">{job.company}</span>
                <span><span className={`badge badge-${job.status}`}>{job.status}</span></span>
                <span className="apps-deadline">{job.deadline ? new Date(job.deadline).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : '—'}</span>
                <span className="apps-actions" onClick={e=>e.stopPropagation()}>
                  <button onClick={e=>handleDelete(job.id,e)} className="apps-del">Delete</button>
                </span>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}
export default Applications;
