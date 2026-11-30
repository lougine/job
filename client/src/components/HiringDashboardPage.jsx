import { useState } from "react";
import { ArrowUpRight, Building2, Download, Plus, Users } from "lucide-react";

export default function HiringDashboardPage({
  jobs,
  employerApps,
  salaryMin,
  setSalaryMin,
  onPostJob,
  onEditJob,
  onDeleteJob,
  onChangeJobStatus,
  onSelectJob,
  onChangeStatus,
  onDownloadCv,
}) {
  const [activeJobId, setActiveJobId] = useState(null);
  const activeJob = jobs.find((job) => job.id === activeJobId);
  const jobApplicants = employerApps.filter(
    (application) => String(application.job?._id) === activeJobId,
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>
            Create <span>oppurtunties</span>
          </h1>
        </div>
        <button className="search-button" onClick={onPostJob}>
          <Plus size={16} /> Post a job
        </button>
      </div>
      <div className="summary-cards">
        <div>
          <small>OPEN ROLES</small>
          <b>{jobs.length}</b>
          <span>Across your workspace</span>
        </div>
        <div>
          <small>TOTAL APPLICANTS</small>
          <b>{employerApps.length}</b>
          <span>Candidates to review</span>
        </div>
        <div>
          <small>NEW THIS WEEK</small>
          <b>
            {
              employerApps.filter(
                (application) =>
                  Date.now() - new Date(application.createdAt).getTime() <=
                  7 * 24 * 60 * 60 * 1000,
              ).length
            }
          </b>
          <span>Recent applications</span>
        </div>
      </div>
      <div className="card-panel employer-panel">
        <div className="panel-heading">
          <div className="panel-icon peach-bg">
            <Building2 size={18} />
          </div>
          <div>
            <b>Your job listings</b>
            <small>Manage roles and find your next teammate</small>
          </div>
          <button className="subtle-action" onClick={onPostJob}>
            <Plus size={15} /> New listing
          </button>
        </div>
        {jobs.length ? (
          jobs.map((job) => {
            const applicantCount = employerApps.filter(
              (application) => String(application.job?._id) === job.id,
            ).length;

            return (
              <div className="employer-row" key={job.id}>
                <div className={`company-logo tiny ${job.tone}`}>
                  {job.logo}
                </div>
                <div className="application-job">
                  <b>{job.title}</b>
                  <small>
                    {job.company} · {job.location}
                  </small>
                </div>
                <span
                  className={`listing-live ${job.status === "closed" ? "is-closed" : ""}`}
                >
                  <i /> {job.status === "closed" ? "Over" : "Live"}
                </span>
                <button
                  type="button"
                  className="subtle-action"
                  onClick={() => setActiveJobId(job.id)}
                >
                  View applicants ({applicantCount})
                </button>
                <button
                  className="icon-button"
                  aria-label={`View ${job.title}`}
                  onClick={() => onSelectJob(job)}
                >
                  <ArrowUpRight size={16} />
                </button>
                <div className="listing-actions">
                  <button
                    type="button"
                    className="subtle-action"
                    onClick={() =>
                      onChangeJobStatus(
                        job,
                        job.status === "closed" ? "open" : "closed",
                      )
                    }
                  >
                    {job.status === "closed" ? "Reopen" : "Mark as over"}
                  </button>
                  <button
                    type="button"
                    className="subtle-action"
                    onClick={() => onEditJob(job)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="listing-delete-button"
                    onClick={() => onDeleteJob(job)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="empty-state">Your job postings will appear here.</div>
        )}
      </div>
      {activeJob && (
        <div className="card-panel employer-panel applicant-panel">
          <div className="panel-heading">
            <div className="panel-icon lilac-bg">
              <Users size={18} />
            </div>
            <div>
              <b>Applicants for {activeJob.title}</b>
              <small>Update candidates for this posting</small>
            </div>
            <button
              type="button"
              className="subtle-action"
              onClick={() => setActiveJobId(null)}
            >
              All postings
            </button>
          </div>
          {jobApplicants.length ? (
            jobApplicants.map((application) => (
              <div className="employer-row" key={application._id}>
                <div className="avatar">
                  {application.candidate?.name
                    ?.split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2) || "?"}
                </div>
                <div className="application-job">
                  <b>
                    {application.candidate?.name || "Candidate"} ·{" "}
                    {application.job?.title || "Role"}
                  </b>
                  <small>
                    {application.candidate?.email || "Email unavailable"} ·
                    Applied{" "}
                    {new Date(application.createdAt).toLocaleDateString()}
                  </small>
                </div>
                {application.cvFileName && (
                  <button
                    className="download-cv-button"
                    onClick={() => onDownloadCv(application)}
                  >
                    <Download size={15} /> CV
                  </button>
                )}
                <select
                  className="status-select"
                  aria-label={`Update ${application.candidate?.name || "candidate"} status`}
                  value={application.status}
                  onChange={(event) =>
                    onChangeStatus(application._id, event.target.value)
                  }
                >
                  <option value="submitted">New</option>
                  <option value="reviewing">In review</option>
                  <option value="interview">Interview</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Declined</option>
                </select>
              </div>
            ))
          ) : (
            <div className="empty-state">
              No applicants for this posting yet.
            </div>
          )}
        </div>
      )}
    </>
  );
}
