import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, BriefcaseBusiness, FileText, Search, ShieldCheck } from 'lucide-react';
import '../styles/home.css';

export default function HomePage({ onFindJobs, onBuildResume, openJobCount = 0 }) {
  const [search, setSearch] = useState('');

  function submitSearch(event) {
    event.preventDefault();
    onFindJobs(search.trim());
  }

  return <div className="public-home">
    <section className="home-hero">
      <div className="home-copy">
        <div className="section-label"><span className="label-dot"/> YOUR NEXT CHAPTER STARTS HERE</div>
        <h1>Find the right job <span>in Egypt.</span></h1>
        <p>Searching for your first role or a fresh start? Find opportunities that fit your skills and education.</p>

        <form className="home-search" onSubmit={submitSearch}>
          <label className="home-search-input">
            <Search size={22}/>
            <input aria-label="Search jobs" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search jobs, skills, or companies"/>
          </label>
          <span className="home-job-count">{openJobCount} early-career roles</span>
          <button type="submit">Search jobs <ArrowUpRight size={18}/></button>
          <div className="home-search-note"><span><ShieldCheck size={15}/> Built for new graduates</span><span>Clear salary and work-style details</span></div>
        </form>
      </div>
      <button className="home-scroll-link" onClick={() => document.querySelector('.home-steps')?.scrollIntoView({ behavior: 'smooth' })} aria-label="Scroll to see how Launchpad helps"><ArrowDown size={21}/></button>
    </section>

    <section className="home-steps">
      <div className="home-section-heading">
        <div className="section-label subdued">A CLEARER WAY TO GET STARTED</div>
        <h2>Take your next step <span>with confidence.</span></h2>
      </div>
      <div className="home-step-grid">
        <button className="home-step" onClick={() => onFindJobs('')}>
          <span className="step-icon mint-bg"><BriefcaseBusiness size={19}/></span>
          <b>Find work that fits</b>
          <p>Explore entry-level opportunities matched to your skills and education.</p>
          <span className="step-link">Browse jobs <ArrowRight size={14}/></span>
        </button>
        <button className="home-step" onClick={onBuildResume}>
          <span className="step-icon lilac-bg"><FileText size={19}/></span>
          <b>Build a polished resume</b>
          <p>Turn your studies, projects, and experience into a resume you can share.</p>
          <span className="step-link">Build my resume <ArrowRight size={14}/></span>
        </button>
        <button className="home-step" onClick={() => onFindJobs('')}>
          <span className="step-icon peach-bg"><ArrowUpRight size={19}/></span>
          <b>Apply and track progress</b>
          <p>Keep applications and employer updates together in one place.</p>
          <span className="step-link">Get started <ArrowRight size={14}/></span>
        </button>
      </div>
    </section>
  </div>;
}
