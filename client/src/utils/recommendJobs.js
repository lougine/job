const domainPatterns = {
  technology:
    /computer science|computer engineering|software|programming|javascript|typescript|react|node\.js|python|java\b|c\+\+|html|css|mongodb|sql|git|developer|engineer|web development|information technology|data analyst|data science|analytics|qa testing|cyber.?security/i,
  design:
    /figma|product design|graphic design|ux\b|ui\b|user experience|user research|visual design|prototyp/i,
  marketing:
    /marketing|communications|content|social media|brand|copywriting|public relations|seo\b/i,
  finance:
    /accounting|accountant|bookkeeping|payroll|finance|financial|accounts payable|accounts receivable|auditing/i,
  people:
    /human resources|\bhr\b|recruiting|recruiter|talent acquisition|people operations/i,
  sales: /sales|business development|account executive|customer success/i,
};

function domainsFor(text) {
  return Object.entries(domainPatterns)
    .filter(([, pattern]) => pattern.test(text))
    .map(([domain]) => domain);
}

function jobDomain(job) {
  const text = `${job.title || ""} ${job.desc || job.description || ""}`;
  const matches = domainsFor(text);
  if (matches.length) return matches;
  return [];
}

export function recommendJobs(jobs, resume, profile) {
  const candidateText = [
    resume?.title,
    resume?.summary,
    resume?.education,
    resume?.experience,
    resume?.skills,
    profile?.title,
    profile?.school,
    profile?.skills,
  ]
    .filter(Boolean)
    .join(" ");
  const candidateDomains = domainsFor(candidateText);
  if (!candidateText.trim() || !candidateDomains.length) return jobs;

  const words = candidateText.toLowerCase().match(/[a-z0-9+#.]+/g) || [];
  return jobs
    .map((job) => {
      const roleDomains = jobDomain(job);
      const sharedDomains = roleDomains.filter((domain) =>
        candidateDomains.includes(domain),
      );
      const text =
        `${job.title || ""} ${job.desc || job.description || ""}`.toLowerCase();
      const sharedTerms = [...new Set(words)].filter(
        (word) => word.length > 2 && text.includes(word),
      );
      return {
        ...job,
        matchScore: sharedDomains.length * 4 + Math.min(sharedTerms.length, 4),
        matched:
          sharedDomains.length > 0 ||
          (!roleDomains.length && sharedTerms.length > 0),
      };
    })
    .filter((job) => job.matched || job.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore);
}
