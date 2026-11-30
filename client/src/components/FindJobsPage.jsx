import {
  ArrowUpRight,
  Clock3,
  Search,
  ShieldCheck,
  CircleDollarSign,
  Upload,
  Zap,
} from "lucide-react";
import JobFilters from "./JobFilters.jsx";

export default function FindJobsPage({
  profile,
  recommendedJobs,
  filtered,
  query,
  setQuery,
  filters,
  toggleJobFilter,
  clearJobFilters,
  jobSalaryMin,
  setJobSalaryMin,
  resumeSaved,
  apply,
  applyWithCv,
  setSelected,
  notify,
  openAuth,
}) {
  return (
    <>
      <section className="welcome-row">
        <div>
          <h1>
            Find work that <span>feels right</span>
          </h1>
        </div>
      </section>
      <section className="search-panel">
        <div className="search-input">
          <Search size={19} />
          <input
            aria-label="Search jobs"
            placeholder="Job title, skill, or company"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <button
          className="search-button"
          onClick={() =>
            document
              .querySelector(".jobs-section")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        >
          Find jobs <ArrowUpRight size={17} />
        </button>
      </section>
      <section className="jobs-section">
        <div className="section-heading">
          <div>
            <h2>
              {profile.role === "employer" ? (
                <>
                  Open roles <span>in the marketplace</span>
                </>
              ) : (
                "\u00a0"
              )}
            </h2>
          </div>
        </div>
        <div className="job-results-layout">
          <JobFilters
            jobs={recommendedJobs}
            filters={filters}
            onToggle={toggleJobFilter}
            onClear={clearJobFilters}
            salaryMin={jobSalaryMin}
            onSalaryChange={setJobSalaryMin}
          />
          <div className="job-list job-results-main">
            {filtered.length ? (
              filtered.map((job) => (
                <article className="job-card" key={job.id}>
                  <div className="job-main">
                    <div className="job-title-row">
                      <h3 onClick={() => setSelected(job)}>{job.title}</h3>
                      {profile._id &&
                        profile.role === "candidate" &&
                        job.matched &&
                        (job.tag === "Featured" ? (
                          <span className="tag featured">Featured</span>
                        ) : job.tag === "Great match" ? (
                          <span className="tag match">For you</span>
                        ) : null)}
                      {profile._id &&
                        profile.role === "candidate" &&
                        job.matched &&
                        job.matchScore > 0 && (
                          <span className="tag match">Matches your resume</span>
                        )}
                    </div>
                    <div className="company-name">
                      {job.company} <span className="dot-sep">·</span>
                      {job.location}
                    </div>
                    <span className="job-posted">
                      <Clock3 size={12} /> {job.time}
                    </span>
                    <div className="job-meta">
                      <span className="job-chip">{job.type}</span>
                      <span className="job-chip">
                        {job.workplace || "Hybrid"}
                      </span>
                      {job.salary && (
                        <span className="job-chip salary">{job.salary}</span>
                      )}
                    </div>
                    <p className="job-details-line">
                      <b>{job.level}</b>
                      <span>·</span>
                      {job.area ? `${job.area} · ` : ""}
                      {job.desc}
                    </p>
                  </div>
                  <div className="job-aside">
                    <div className={`company-logo ${job.tone}`}>{job.logo}</div>
                    <div className="job-actions">
                      <div className="application-actions">
                        <button
                          className={`apply-btn ${resumeSaved ? "" : "needs-resume"}`}
                          title={
                            !profile._id
                              ? "Sign in and save a resume to apply"
                              : profile.role !== "candidate"
                                ? "Candidate accounts can apply"
                                : "Quick apply with your saved resume"
                          }
                          onClick={() => apply(job)}
                        >
                          {!profile._id
                            ? "Sign in"
                            : profile.role !== "candidate"
                              ? "Candidate only"
                              : "Quick apply"}
                          <ArrowUpRight size={14} />
                        </button>
                        <label
                          className="upload-apply-btn"
                          title="Apply by uploading a PDF, DOC, or DOCX CV"
                          onClick={(event) => {
                            if (!profile._id) {
                              event.preventDefault();
                              openAuth("login");
                            } else if (profile.role !== "candidate") {
                              event.preventDefault();
                              notify("Candidate accounts can apply to jobs.");
                            }
                          }}
                        >
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={(event) => {
                              const file = event.target.files?.[0];
                              if (file) applyWithCv(job, file);
                              event.target.value = "";
                            }}
                          />
                          <Upload size={14} /> Upload CV
                        </label>
                      </div>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">
                No jobs found. Try changing your search or filters.
              </div>
            )}
            <div className="jobs-footer">
              Showing <b>{filtered.length}</b> of{" "}
              <b>{recommendedJobs.length}</b> recommended roles
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
