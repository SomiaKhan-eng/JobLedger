import { Link, useNavigate, useLocation } from 'react-router-dom';
import './Navbar.css';
function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const handleLogout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/login'); };
  const isActive = (path) => location.pathname === path;
  return (
    <nav className="nav">
      <div className="nav-inner">
        <Link to="/dashboard" className="nav-logo"><span className="nav-logo-mark">◆</span> JobLedger</Link>
        <div className="nav-links">
          {[['Dashboard','/dashboard'],['Applications','/applications'],['AI Analysis','/ai-analysis'],['+ Add Job','/add-job']].map(([label,path]) => (
            <Link key={path} to={path} className={`nav-link ${isActive(path) ? 'nav-link-active' : ''}`}>{label}</Link>
          ))}
        </div>
        <div className="nav-right">
          <Link to="/profile" className={`nav-avatar-link ${isActive('/profile')||isActive('/settings') ? 'nav-avatar-active':''}`}>
            <div className="nav-avatar">{user?.name?.charAt(0)?.toUpperCase()||'?'}</div>
            <span className="nav-username">{user?.name?.split(' ')[0]}</span>
          </Link>
          <button onClick={handleLogout} className="nav-logout">Logout</button>
        </div>
      </div>
    </nav>
  );
}
export default Navbar;
