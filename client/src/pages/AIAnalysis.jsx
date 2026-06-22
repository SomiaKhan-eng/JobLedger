import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getJobs, analyzeCV } from '../services/api';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import './AIAnalysis.css';

function AIAnalysis() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => { fetchJobs(); }, []);
  const fetchJobs = async () => { try { const r = await getJobs(); setJobs(r.data); } catch(e){} };
  const handleAnalyze = async () => {
    if (!selectedJob) return toast.error('Select a job first');
    if (!selectedJob.job_description) return toast.error('This job has no description');
    setLoading(true); setAnalysis(null);
    try { const r = await analyzeCV(selectedJob.id,{job_description:selectedJob.job_description}); setAnalysis(r.data); toast.success('Analysis complete'); }
    catch(err) { toast.error(err.response?.data?.message||'Analysis failed'); }
    setLoading(false);
  };
  const matchColor = (p) => p>=70?'var(--green)':p>=40?'var(--yellow)':'var(--red)';
  return (
    <div className="page">
      <Navbar />
      <div className="ai-wrap">
        <div className="ai-header"><h1 className="ai-title">AI Analysis</h1><p className="ai-sub">Match your CV against a job description using AI — powered by your uploaded CV and GitHub profile.</p></div>
        <div className="ai-grid">
          <div className="ai-left">
            <div className="card">
              <p className="section-title" style={{marginBottom:'14px'}}>1. Select a Job</p>
              <div className="ai-job-list">
                {jobs.map(job => (
                  <div key={job.id} className={`ai-job-opt ${selectedJob?.id===job.id?'ai-job-active':''}`} onClick={()=>setSelectedJob(job)}>
                    <p className="ai-job-role">{job.role}</p>
                    <p className="ai-job-co">{job.company}</p>
                    {!job.job_description && <p className="ai-job-warn">⚠ No description added</p>}
                  </div>
                ))}
                {jobs.length===0 && <p style={{color:'var(--text-3)',fontSize:'13px'}}>No jobs yet. <Link to="/add-job" style={{color:'var(--navy)'}}>Add one →</Link></p>}
              </div>
            </div>
            <div className="card ai-cv-card">
              <p className="section-title" style={{marginBottom:'10px'}}>2. CV Source</p>
              <div className="ai-cv-row">
                <span style={{fontSize:'20px'}}>📄</span>
                <div><p style={{fontSize:'13px',color:'var(--text-2)',marginBottom:'3px'}}>Auto-pulled from your profile</p><Link to="/settings" style={{fontSize:'12px',color:'var(--text-3)',borderBottom:'1px solid var(--border)'}}>Manage CV →</Link></div>
              </div>
            </div>
            <button onClick={handleAnalyze} className={`btn btn-primary ai-analyze-btn ${loading?'ai-loading':''}`} disabled={loading}>{loading?'Analyzing...':'✦ Analyze with AI'}</button>
          </div>
          <div className="ai-right">
            {!analysis && !loading && (<div className="card ai-empty"><div className="ai-empty-icon">◈</div><p style={{color:'var(--text-3)',fontSize:'13px'}}>Select a job and click Analyze</p></div>)}
            {loading && (<div className="card ai-empty"><div className="ai-empty-icon ai-spin">◈</div><p style={{color:'var(--text-3)',fontSize:'13px'}}>Analyzing your CV...</p></div>)}
            {analysis && (
              <div className="ai-results">
                <div className="card">
                  <p className="section-title" style={{marginBottom:'14px'}}>Match Score</p>
                  <div className="ai-score-row">
                    <span className="ai-score-n" style={{color:matchColor(analysis.match_percentage)}}>{analysis.match_percentage}%</span>
                    <div className="ai-bar-bg"><div className="ai-bar-fill" style={{width:`${analysis.match_percentage}%`,background:matchColor(analysis.match_percentage)}} /></div>
                  </div>
                </div>
                <div className="card">
                  <p className="section-title" style={{marginBottom:'12px'}}>Missing Skills</p>
                  <div className="ai-tags">{analysis.missing_skills?.length>0?analysis.missing_skills.map((s,i)=><span key={i} className="ai-skill-tag">{s}</span>):<p style={{color:'var(--green)',fontSize:'13px'}}>✓ No major gaps found</p>}</div>
                </div>
                <div className="card">
                  <p className="section-title" style={{marginBottom:'12px'}}>Suggestions</p>
                  {analysis.suggestions?.map((s,i)=><div key={i} className="ai-suggestion"><span className="ai-arrow">→</span><p className="ai-sug-text">{s}</p></div>)}
                </div>
                <div className="card">
                  <p className="section-title" style={{marginBottom:'12px'}}>Interview Questions</p>
                  {analysis.interview_questions?.map((q,i)=><div key={i} className="ai-question"><span className="ai-q-num">Q{i+1}</span><p className="ai-q-text">{q}</p></div>)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export default AIAnalysis;
