import { useState, useEffect } from 'react';
import { getProfile, updateProfile, uploadProfileCV } from '../services/api';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import './Settings.css';

function Settings() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({name:'',linkedin:'',github:''});
  const [cvFile, setCvFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cvLoading, setCvLoading] = useState(false);
  useEffect(() => { fetchProfile(); }, []);
  const fetchProfile = async () => { try { const r = await getProfile(); setProfile(r.data); setForm({name:r.data.name||'',linkedin:r.data.linkedin||'',github:r.data.github||''}); } catch(e){} };
  const handleChange = (e) => setForm({...form,[e.target.name]:e.target.value});
  const handleSave = async () => {
    setLoading(true);
    try { await updateProfile(form); const u={...JSON.parse(localStorage.getItem('user')),name:form.name}; localStorage.setItem('user',JSON.stringify(u)); toast.success('Saved'); fetchProfile(); }
    catch { toast.error('Update failed'); }
    setLoading(false);
  };
  const handleCVUpload = async () => {
    if (!cvFile) return toast.error('Select a file first');
    setCvLoading(true);
    try { const fd=new FormData(); fd.append('cv',cvFile); await uploadProfileCV(fd); toast.success('CV uploaded'); fetchProfile(); setCvFile(null); }
    catch { toast.error('Upload failed'); }
    setCvLoading(false);
  };
  if (!profile) return <div className="loading">Loading...</div>;
  return (
    <div className="page">
      <Navbar />
      <div className="set-wrap">
        <div className="set-header"><h1 className="set-title">Settings</h1><p className="set-sub">Manage your account and preferences</p></div>

        <div className="set-section">
          <p className="section-title set-section-label">Personal Info</p>
          <div className="card set-card">
            <div className="set-row">
              <div className="set-field"><label className="label">Full Name</label><input className="input" name="name" value={form.name} onChange={handleChange} placeholder="Your name" /></div>
              <div className="set-field"><label className="label">Email</label><input className="input" value={profile.email} disabled /><span style={{fontSize:'11px',color:'var(--text-4)',marginTop:'4px'}}>Cannot be changed</span></div>
            </div>
            <div className="set-row">
              <div className="set-field"><label className="label">LinkedIn URL</label><input className="input" name="linkedin" value={form.linkedin} onChange={handleChange} placeholder="https://linkedin.com/in/you" /></div>
              <div className="set-field"><label className="label">GitHub URL</label><input className="input" name="github" value={form.github} onChange={handleChange} placeholder="https://github.com/you" /></div>
            </div>
            <div className="set-actions"><button onClick={handleSave} className="btn btn-primary" disabled={loading}>{loading?'Saving...':'Save Changes'}</button></div>
          </div>
        </div>

        <div className="set-section">
          <p className="section-title set-section-label">CV Management</p>
          <div className="card set-card">
            <p style={{fontSize:'13px',color:'var(--text-3)',marginBottom:'16px',lineHeight:'1.6'}}>Upload your CV once — it's automatically used in AI Analysis alongside your GitHub data.</p>
            {profile.cv_url
              ? <div className="set-cv-current"><span style={{fontSize:'20px'}}>📄</span><div><p style={{fontSize:'13px',color:'var(--green)',fontWeight:'500',marginBottom:'3px'}}>CV Active ✓</p><a href={profile.cv_url} target="_blank" rel="noreferrer" style={{fontSize:'12px',color:'var(--text-3)',borderBottom:'1px solid var(--border)'}}>View current CV →</a></div><span className="badge badge-offered" style={{marginLeft:'auto'}}>Active</span></div>
              : <div className="set-cv-empty">No CV uploaded yet</div>
            }
            <div className="set-upload-area">
              <label className="label">{profile.cv_url?'Replace CV':'Upload CV'}</label>
              <input type="file" accept=".pdf,.doc,.docx" onChange={e=>setCvFile(e.target.files[0])} style={{color:'var(--text-3)',fontSize:'13px'}} />
              {cvFile && <p style={{fontSize:'12px',color:'var(--text-2)'}}>Selected: {cvFile.name}</p>}
              <button onClick={handleCVUpload} className="btn btn-ghost set-upload-btn" disabled={cvLoading}>{cvLoading?'Uploading...':'↑ Upload'}</button>
            </div>
          </div>
        </div>

        <div className="set-section">
          <p className="section-title set-section-label" style={{color:'var(--red)'}}>Danger Zone</p>
          <div className="card set-card set-danger-card">
            <div className="set-danger-row">
              <div><p style={{fontSize:'13px',fontWeight:'500',color:'var(--red)',marginBottom:'4px'}}>Delete Account</p><p style={{fontSize:'12px',color:'var(--text-3)'}}>Permanently delete your account and all data. Cannot be undone.</p></div>
              <button className="btn btn-danger" onClick={()=>toast.info('Coming soon')}>Delete Account</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default Settings;
