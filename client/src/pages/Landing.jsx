import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Landing.css';

function Landing() {
  const observerRef = useRef(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.15 }
    );
    document.querySelectorAll('.reveal').forEach(el => observerRef.current.observe(el));
    return () => observerRef.current?.disconnect();
  }, []);

  return (
    <div className="landing">
      {/* Nav */}
      <nav className="l-nav">
        <div className="l-nav-inner">
          <Link to="/" className="l-logo">
            <span className="l-logo-mark">◆</span> JobLedger
          </Link>
          <div className="l-nav-links">
            <a href="#features" className="l-nav-link">Features</a>
            <a href="#how" className="l-nav-link">How it works</a>
          </div>
          <div className="l-nav-actions">
            <Link to="/login" className="btn btn-ghost l-nav-btn">Sign in</Link>
            <Link to="/register" className="btn btn-primary l-nav-btn">Get started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="l-hero">
        <div className="l-hero-inner">
          <div className="l-hero-badge reveal">Job Search Intelligence</div>
          <h1 className="l-hero-title reveal">
            Track applications.<br />
            <span className="serif l-hero-title-em">Analyze smarter.</span><br />
            Land the role.
          </h1>
          <p className="l-hero-sub reveal">
            JobLedger combines application tracking, AI-powered CV analysis,
            and GitHub integration in one clean workspace built for serious job seekers.
          </p>
          <div className="l-hero-actions reveal">
            <Link to="/register" className="btn btn-primary l-hero-cta">Start for free →</Link>
            <Link to="/login" className="l-hero-login">Already have an account? Sign in</Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="l-stats reveal">
        <div className="l-stats-inner">
          {[
            ['Track', 'Every application in one place'],
            ['Analyze', 'CV vs job description with AI'],
            ['Connect', 'GitHub profile for richer insights'],
            ['Prepare', 'Interview questions generated for you'],
          ].map(([title, desc]) => (
            <div key={title} className="l-stat-item">
              <span className="l-stat-title">{title}</span>
              <span className="l-stat-desc">{desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="l-features" id="features">
        <div className="l-section-inner">
          <div className="l-section-label reveal">Features</div>
          <h2 className="l-section-title reveal">Everything you need to<br /><span className="serif">land your next role</span></h2>

          <div className="l-features-grid">
            {[
              {
                icon: '📋',
                title: 'Application Tracking',
                desc: 'Manage every job application from first contact to final offer. Track status, deadlines, notes, and job descriptions in one organized pipeline.',
                tags: ['Status tracking', 'Deadlines', 'Notes']
              },
              {
                icon: '🤖',
                title: 'AI CV Analysis',
                desc: 'Upload your CV once. Our AI matches it against any job description, identifies missing skills, and generates tailored interview questions.',
                tags: ['Match scoring', 'Skill gaps', 'Interview prep']
              },
              {
                icon: '💻',
                title: 'GitHub Integration',
                desc: 'Connect your GitHub profile to automatically pull your repos, languages, and project stats into your analysis for richer, more accurate results.',
                tags: ['Repo stats', 'Language breakdown', 'Project showcase']
              },
            ].map((f, i) => (
              <div key={f.title} className="l-feature-card reveal" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="l-feature-icon">{f.icon}</div>
                <h3 className="l-feature-title">{f.title}</h3>
                <p className="l-feature-desc">{f.desc}</p>
                <div className="l-feature-tags">
                  {f.tags.map(t => <span key={t} className="l-feature-tag">{t}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="l-how" id="how">
        <div className="l-section-inner">
          <div className="l-section-label reveal">How it works</div>
          <h2 className="l-section-title reveal">From application to<br /><span className="serif">offer letter</span></h2>

          <div className="l-steps">
            {[
              { n: '01', title: 'Add your applications', desc: 'Log every job you apply for with company, role, status, and the full job description.' },
              { n: '02', title: 'Upload your CV once', desc: 'Your CV is stored securely and automatically used every time you run an analysis.' },
              { n: '03', title: 'Connect GitHub', desc: 'Link your GitHub profile to enrich your analysis with real project data and language stats.' },
              { n: '04', title: 'Analyze & prepare', desc: 'Get an instant match score, identify skill gaps, and receive tailored interview questions for each role.' },
            ].map((s, i) => (
              <div key={s.n} className="l-step reveal" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="l-step-num">{s.n}</div>
                <div className="l-step-content">
                  <h3 className="l-step-title">{s.title}</h3>
                  <p className="l-step-desc">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="l-cta reveal">
        <div className="l-cta-inner">
          <h2 className="l-cta-title">Ready to take control<br /><span className="serif">of your job search?</span></h2>
          <p className="l-cta-sub">Free to use. No credit card required.</p>
          <Link to="/register" className="btn btn-primary l-cta-btn">Create your account →</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="l-footer">
        <div className="l-footer-inner">
          <div className="l-footer-left">
            <span className="l-footer-logo">◆ JobLedger</span>
            <span className="l-footer-copy">© 2026 JobLedger. Built for job seekers.</span>
          </div>
          <div className="l-footer-links">
            <Link to="/login">Sign in</Link>
            <Link to="/register">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
