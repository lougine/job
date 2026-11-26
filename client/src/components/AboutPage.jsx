import { ArrowUpRight, Heart, ShieldCheck, Sprout, Users } from 'lucide-react';
import '../styles/about.css';

export default function AboutPage({ onFindJobs }) {
  return <div className="about-page">
    <section className="about-hero">
      <div className="section-label"><span className="label-dot"/> ABOUT Opportune</div>
      <h1>Every career starts <span>somewhere.</span></h1>
      <p className="subheading">We’re here to make that first step feel a little clearer, fairer, and more possible.</p>
      <div className="about-illustration" aria-hidden="true"><div className="about-illustration-sun"/><div className="about-illustration-path"><i/><i/><i/><i/></div><div className="about-illustration-goal-marker"><Sprout size={27}/></div></div>
    </section>
    <section className="about-story"><div className="about-story-icon"><Heart size={21}/></div><div><div className="section-label subdued">WHY WE’RE HERE</div><h2>A better beginning for <span>new talent.</span></h2><p>Starting a career can be overwhelming. Job listings are scattered, expectations can be unclear, and a blank resume page is hard to face. Opportune brings the essentials together so graduates can present their strengths and find roles that fit their education and ambitions.</p></div></section>
    <section className="about-values"><div className="home-section-heading"><div className="section-label subdued">WHAT GUIDES US</div><h2>Built around the people <span>starting out.</span></h2></div><div className="about-value-grid">
      <article><span className="step-icon mint-bg"><Sprout size={19}/></span><h3>Room to grow</h3><p>We make early-career opportunities easier to find, including roles that welcome emerging talent.</p></article>
      <article><span className="step-icon peach-bg"><ShieldCheck size={19}/></span><h3>Clarity matters</h3><p>Clear details about location, work style, and salary help candidates make informed choices.</p></article>
      <article><span className="step-icon lilac-bg"><Users size={19}/></span><h3>People first</h3><p>Useful tools for candidates and employers help create more thoughtful connections.</p></article>
    </div></section>
    <section className="about-cta"><div><b>Ready for your next step?</b><p>Explore roles and find a place to begin.</p></div><button className="search-button" onClick={onFindJobs}>Find a job <ArrowUpRight size={16}/></button></section>
  </div>;
}
