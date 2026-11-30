export default function ApplicationsPage({
  applications,
  jobs,
  setSelected,
  onBrowseJobs,
}) {
  const inReview = applications.filter(
    (application) => application.status === "In review",
  ).length;

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>
            Your applications
          </h1>
        </div>
        <span className="dashboard-date">Updated just now</span>
      </div>
      <div className="summary-cards">
        <div>
          <small>APPLICATIONS SENT</small>
          <b>{applications.length}</b>
          <span>Your effort adds up</span>
        </div>
        <div>
          <small>IN REVIEW</small>
          <b>{inReview}</b>
          <span>Companies have your details</span>
        </div>
        <div>
          <small>REPLIES</small>
          <b>
            {
              applications.filter((application) =>
                ["Interview", "Accepted"].includes(application.status),
              ).length
            }
          </b>
          <span>Good things take time</span>
        </div>
      </div>
      <div className="card-panel application-panel">
        <div className="panel-heading">
          <div>
            <b>Application tracker</b>
            <small>Every step in one place</small>
          </div>
        </div>
        {applications.length ? (
          applications.map((application) => (
            <div className="application-row" key={application.jobId}>
              <div className="company-logo tiny">
                {jobs.find((job) => job.id === application.jobId)?.logo || "J"}
              </div>
              <div className="application-job">
                <b>{application.title}</b>
                <small>
                  {application.company} · Applied {application.date}
                  {application.cvFileName ? " · CV attached" : ""}
                </small>
              </div>
              <span className="application-status">
                <i /> {application.status}
              </span>
              <button
                className="subtle-action"
                aria-label={`View ${application.title}`}
                onClick={() =>
                  setSelected(jobs.find((job) => job.id === application.jobId))
                }
              >View</button>
            </div>
          ))
        ) : (
          <div className="empty-apps">
            <b>Your next chapter starts with one application.</b>
            <p>Apply and follow every update from here.</p>
            <button className="search-button" onClick={onBrowseJobs}>
              Explore open roles
            </button>
          </div>
        )}
      </div>
    </>
  );
}
