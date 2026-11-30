import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Clock3,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import "../styles/home.css";

export default function HomePage({
  onFindJobs,
  onGetStarted,
  latestJobs = [],
}) {
  const [search, setSearch] = useState("");
  function scrollToApplications() {
    document
      .querySelector(".home-tracking")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="public-home">
      <section className="home-hero">
        <div className="home-copy">
          <h1>
            Find the right job <span>in Egypt</span>
          </h1>
          <p>
            Searching for your first role or a fresh start? Find opportunities
            that fit your skills and education.
          </p>
          <form
            className="home-search"
            onSubmit={(event) => {
              event.preventDefault();
              onFindJobs(search.trim());
            }}
          >
            <label className="home-search-input">
              <Search size={22} />
              <input
                aria-label="Search jobs"
                placeholder="Search jobs, skills, or companies"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <span className="home-job-count">Search verified listings</span>
            <button type="submit">
              Search jobs <ArrowUpRight size={18} />
            </button> 
          </form>
        </div>
        <button
          className="home-scroll-link"
          onClick={scrollToApplications}
          aria-label="Scroll to application tracking"
        >
          <ArrowDown size={21} />
        </button>
      </section>

      <section className="home-tracking">
        <div className="home-tracking-inner">
          <div className="home-tracking-copy">
            <h2>Track your application, the easy way.</h2>
            <p>
              Follow your applications from the moment you apply. See status
              updates from employers and keep your job search moving forward.
            </p>
            <button className="home-primary-button" onClick={onGetStarted}>
              Get started now <ArrowRight size={17} />
            </button>
          </div>

          <div
            className="tracking-illustration"
            aria-label="Application tracker preview"
          >
            <div className="tracking-card">
              <div className="tracking-card-top">
                <span className="tracking-card-icon">
                  <BriefcaseBusiness size={17} />
                </span>
              </div>
              <b className="tracking-job-title">
                {latestJobs[0]?.title || "Your next opportunity"}
              </b>
              <span className="tracking-company">
                {latestJobs[0]?.company || "Your application tracker"}
                {latestJobs[0]?.location ? ` · ${latestJobs[0].location}` : ""}
              </span>
              <ol className="tracking-timeline">
                <li className="complete">
                  <span className="timeline-dot">
                    <Check size={11} />
                  </span>
                  <span>Application sent</span>
                  <small>Applied</small>
                </li>
                <li className="current">
                  <span className="timeline-dot" />
                  <span>Employer review</span>
                  <small>Next</small>
                </li>
                <li>
                  <span className="timeline-dot" />
                  <span>Interview</span>
                </li>
                <li>
                  <span className="timeline-dot" />
                  <span>Decision</span>
                </li>
              </ol>
              <button className="tracking-view-button" onClick={onGetStarted}>
                View your applications
              </button>
            </div>
            <span className="tracking-orbit orbit-one" />
            <span className="tracking-orbit orbit-two" />
          </div>
        </div>
      </section>

      <section className="home-latest-jobs">
        <div className="latest-jobs-heading">
          <div>
            <div className="home-eyebrow">FRESH OPPORTUNITIES</div>
            <h2>Latest jobs</h2>
          </div>
          <button onClick={() => onFindJobs("")}>
            Browse all jobs <ArrowRight size={16} />
          </button>
        </div>
        {latestJobs.length ? (
          <div className="latest-jobs-grid">
            {latestJobs.slice(0, 4).map((job) => (
              <button
                className="latest-job-card"
                key={job.id || job._id || job.title}
                onClick={() => onFindJobs(job.title)}
              >
                <span className="latest-job-company">{job.company}</span>
                <b>{job.title}</b>
                <span className="latest-job-location">
                  <MapPin size={13} /> {job.location}
                </span>
                <span className="latest-job-footer">
                  <span>{job.salary}</span>
                  <span>
                    <Clock3 size={12} /> {job.time}
                  </span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="latest-jobs-empty">
            New opportunities will appear here soon.
          </div>
        )}
      </section>
    </div>
  );
}
