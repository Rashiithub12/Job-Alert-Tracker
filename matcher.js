const teamSkills = [
  "data entry",
  "internet research",
  "research",
  "leads",
  "customer service",
  "web search",
  "virtual assistant",
  "data processing",
  "web scraping",
  "linkedin",
  "customer support",
  "data mining",
  "email marketing",
  "linkedin recruiting",
  "lead generation",
  "email handling",
  "administrative support",
  "transcription",
  "human resources",
  "data scraping",
  "interviewing",
  "b2b marketing",
  "apollo",
  "chat operation",
  "video upload",
  "dns",
  "helpdesk",
  "data cleansing",
  "talent acquisition",
  "customer experience",
  "contact center services",
  "data collection",
  "email campaign",
  "chatgpt",
  "generative ai",
  "data annotating",
];

// Normalize skills once
const normalizedSkills =
  teamSkills.map(s => s.toLowerCase());

function matchJobs(jobs) {

  return jobs.filter(job => {

    const jobSkills =
      job.skills.map(s =>
        s.toLowerCase()
      );

    const title =
      job.title.toLowerCase();

    // Count how many team skills match
    const matchCount =
      jobSkills.filter(skill =>
        normalizedSkills.some(team =>
          skill.includes(team)
        )
      ).length;

    const titleMatch =
      normalizedSkills.some(team =>
        title.includes(team)
      );

    // Require 2+ skill matches, OR 1 skill match + title match for relevance
    return matchCount >= 2 || (matchCount >= 1 && titleMatch);
  });
}

module.exports = matchJobs;
