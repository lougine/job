import { useState } from 'react';
import { ArrowLeft, ArrowRight, CircleCheck, Download, FileText, PanelTop, ShieldCheck } from 'lucide-react';

const steps = ['Your details', 'Education', 'Experience & skills', 'Preview'];

export default function ResumePage({ resume, change, pdf, onSignIn, signedIn }) {
  const [step, setStep] = useState(0);
  const [template, setTemplate] = useState('Classic');
  const fields = (items) => items.map(([key, label, multiline]) => (
    <label className="form-label" key={key}>{label}
      {multiline ? <textarea rows="3" value={resume[key] || ''} onChange={(event) => change(key, event.target.value)} />
        : <input value={resume[key] || ''} onChange={(event) => change(key, event.target.value)} />}
    </label>
  ));

  return <>
    <div className="section-label"><span className="label-dot"/> YOUR STORY, YOUR NEXT STEP</div>
    <section className="page-heading"><div><h1>Build a resume <span>that’s yours.</span></h1><p className="subheading">A few guided steps turn your experience into a polished resume.</p></div></section>
    <div className="resume-wizard card-panel">
      <div className="resume-steps" aria-label="Resume progress">{steps.map((label, index) => <div key={label} className={index === step ? 'current' : index < step ? 'complete' : ''}><span>{index < step ? <CircleCheck size={15}/> : index + 1}</span>{label}</div>)}</div>
      {step < 3 ? <div className="resume-step-content">
        {step === 0 && <>{fields([['name', 'Full name'], ['title', 'Professional title'], ['email', 'Email'], ['phone', 'Phone'], ['location', 'City / location'], ['summary', 'A short introduction', true]])}</>}
        {step === 1 && <>{fields([['education', 'Education and graduation year', true]])}<p className="wizard-hint">Include your degree, school, and expected or completed graduation date.</p></>}
        {step === 2 && <>{fields([['experience', 'Projects, internships, or work experience', true], ['skills', 'Skills (separate with commas)', true]])}<p className="wizard-hint">Class projects, volunteer work, and coursework all count as experience.</p></>}
        <div className="wizard-actions">{step > 0 && <button className="subtle-action" onClick={() => setStep(step - 1)}><ArrowLeft size={15}/> Back</button>}<button className="search-button" onClick={() => setStep(step + 1)}>Continue <ArrowRight size={15}/></button></div>
      </div> : <div className="resume-review">
        <div><div className="template-row"><span>Choose a look</span><div className="template-options">{['Classic', 'Modern', 'Simple'].map((name) => <button key={name} className={`template-option ${template === name ? 'selected' : ''}`} onClick={() => setTemplate(name)}><span className={`template-preview preview-${name.toLowerCase()}`}><i/><i/><i/></span><b>{name}</b></button>)}</div></div><p className="wizard-hint">Review your details below. Your changes save automatically on this device.</p><button className="subtle-action" onClick={() => setStep(0)}><FileText size={15}/> Edit my details</button></div>
        <div className="resume-preview-wrap"><div className="preview-top"><b><PanelTop size={16}/> Live preview</b><span>{template.toUpperCase()} TEMPLATE</span></div><div className={`resume-paper resume-${template.toLowerCase()}`}><div className="paper-top"><h2>{resume.name || 'Your Name'}</h2><b>{resume.title || 'Professional title'}</b><small>{resume.email}　·　{resume.phone}</small><small>{resume.location}</small></div>{[['PROFILE', resume.summary], ['EDUCATION', resume.education], ['EXPERIENCE', resume.experience], ['SKILLS', resume.skills]].map(([label, value]) => <div className="paper-section" key={label}><h4>{label}</h4><p>{value || 'Add a little detail to fill in this section.'}</p></div>)}</div><div className="privacy-note"><ShieldCheck size={15}/> Only shared with employers when you apply.</div></div>
        <div className="wizard-actions"><button className="subtle-action" onClick={() => setStep(2)}><ArrowLeft size={15}/> Back</button><button className="search-button" onClick={() => signedIn ? pdf(template) : onSignIn()}>{signedIn ? <><Download size={16}/> Download PDF</> : <>Sign in to download <ArrowRight size={15}/></>}</button></div>
      </div>}
    </div>
  </>;
}
