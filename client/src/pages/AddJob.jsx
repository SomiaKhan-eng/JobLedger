import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addJob } from '../services/api';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import './AddJob.css';

function AddJob() {
  const [form, setForm] = useState({ company:'',role:'',status:'applied',deadline:'',job_description:'',notes:'' });
  const navigate = useNavigate();
  const handleChange = (e) => setForm({...form,[e.target.name]:e.target.value});
  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await addJob(form); toast.success('Application added'); navigate('/applications'); }
    catch { toast.error('Failed to add'); }
  };
  return (
    <div className="page">
      <Navbar />
      <div className="addjob-wrap">
        <div className="addjob-header"><h1 className="addjob-title">New Application</h1><p className="addjob-sub">Track a new job application</p></div>
        <div className="card addjob-card">
          <form onSubmit={handleSubmit} className="addjob-form">
            <div className="addjob-row">
              <div className="addjob-field"><label className="label">Company</label><input className="input" type="text" name="company" placeholder="e.g. Google" value={form.company} onChange={handleChange} required /></div>
              <div className="addjob-field"><label className="label">Role</label><input className="input" type="text" name="role" placeholder="e.g. Frontend Engineer" value={form.role} onChange={handleChange} required /></div>
            </div>
            <div className="addjob-row">
              <div className="addjob-field"><label className="label">Status</label><select className="input" name="status" value={form.status} onChange={handleChange}><option value="applied">Applied</option><option value="interview">Interview</option><option value="offered">Offered</option><option value="rejected">Rejected</option></select></div>
              <div className="addjob-field"><label className="label">Deadline</label><input className="input" type="date" name="deadline" value={form.deadline} onChange={handleChange} /></div>
            </div>
            <div className="addjob-field"><label className="label">Job Description</label><textarea className="input addjob-ta" name="job_description" placeholder="Paste the job description here — used for AI analysis..." value={form.job_description} onChange={handleChange} rows={6} /></div>
            <div className="addjob-field"><label className="label">Notes</label><textarea className="input addjob-ta" name="notes" placeholder="Personal notes, referrals, contact info..." value={form.notes} onChange={handleChange} rows={3} /></div>
            <div className="addjob-actions">
              <button type="button" onClick={()=>navigate('/applications')} className="btn btn-ghost">Cancel</button>
              <button type="submit" className="btn btn-primary">Add Application</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
export default AddJob;
