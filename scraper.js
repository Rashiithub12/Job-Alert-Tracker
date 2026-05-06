require("dotenv").config();
const axios = require("axios");

const API_BASE = "https://www.freelancer.com/api/projects/0.1";
const TOKEN = process.env.FREELANCER_TOKEN;

// Your team's skills mapped to Freelancer job IDs
const SKILL_IDS = [
  36,   // Data Processing
  39,   // Data Entry
  79,   // Customer Support
  95,   // Web Scraping
  121,  // Transcription
  129,  // Virtual Assistant
  145,  // Human Resources
  334,  // Data Mining
  447,  // Linkedin
  569,  // Email Marketing
  671,  // Customer Service
  692,  // Internet Research
  1072, // Data Cleansing
  1683, // Lead Generation
  1691, // Administrative Support
  1988, // B2B Marketing
  2282, // Data Collection
  2836, // Generative AI
];

function parseProjects(projects) {
  return projects.map(p => {
    const skills = (p.jobs || []).map(j => j.name);

    let budget = "Not Mentioned";
    if (p.budget) {
      const curr = p.currency?.code || "USD";
      if (p.budget.minimum && p.budget.maximum) {
        budget = `$${p.budget.minimum} - $${p.budget.maximum} ${curr}`;
      } else if (p.budget.minimum) {
        budget = `$${p.budget.minimum}+ ${curr}`;
      }
    }

    const bids = p.bid_stats?.bid_count !== undefined
      ? `${p.bid_stats.bid_count} bids`
      : "0 bids";

    const verified = p.owner?.status?.payment_verified
      ? "Verified"
      : "Not Verified";

    return {
      title: p.title || "No Title",
      link: `https://www.freelancer.com/projects/${p.seo_url || p.id}`,
      budget,
      skills,
      description: p.preview_description || "",
      bids,
      verified,
      postedTime: p.time_submitted
        ? new Date(p.time_submitted * 1000).toISOString()
        : new Date().toISOString(),
    };
  });
}

async function scrapeJobs() {
  if (!TOKEN) {
    console.log("ERROR: FREELANCER_TOKEN not set in .env");
    return [];
  }

  // Try recommended endpoint first (exact dashboard Project Alerts)
  try {
    const url = `${API_BASE}/projects/recommended/?limit=50&job_details=true&user_details=true`;
    const { data } = await axios.get(url, {
      headers: { "Freelancer-OAuth-V1": TOKEN },
      timeout: 30000,
    });

    if (data.status === "success" && data.result?.projects?.length > 0) {
      const jobs = parseProjects(data.result.projects);
      console.log(`API (recommended): ${jobs.length} projects from dashboard`);
      return jobs;
    }
  } catch (err) {
    console.log("Recommended endpoint failed, falling back to active...");
  }

  // Fallback: active projects filtered by skill IDs
  try {
    const jobParams = SKILL_IDS.map(id => "jobs[]=" + id).join("&");
    const url = `${API_BASE}/projects/active/?${jobParams}&limit=50&sort_field=time_submitted&job_details=true&user_details=true`;

    const { data } = await axios.get(url, {
      headers: { "Freelancer-OAuth-V1": TOKEN },
      timeout: 30000,
    });

    if (data.status !== "success" || !data.result?.projects) {
      console.log("API response issue:", data.status, data.message);
      return [];
    }

    const jobs = parseProjects(data.result.projects);
    console.log(`API (active): ${jobs.length} projects matching your skills`);
    return jobs;

  } catch (err) {
    if (err.response?.status === 401) {
      console.log("AUTH ERROR: Token expired or invalid");
    } else {
      console.log("API Error:", err.message);
    }
    return [];
  }
}

module.exports = scrapeJobs;
