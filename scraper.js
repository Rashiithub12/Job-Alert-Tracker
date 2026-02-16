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
  199,  // Web Search
  334,  // Data Mining
  447,  // Linkedin
  569,  // Email Marketing
  671,  // Customer Service
  689,  // Helpdesk
  692,  // Internet Research
  694,  // Email Handling
  1072, // Data Cleansing
  1442, // Talent Acquisition
  1467, // Contact Center Services
  1683, // Lead Generation
  1691, // Administrative Support
  1988, // B2B Marketing
  2282, // Data Collection
  2512, // Chat Operation
  2791, // ChatGPT
  2836, // Generative AI
  2887, // Data Annotating
];

async function scrapeJobs() {
  if (!TOKEN) {
    console.log("ERROR: FREELANCER_TOKEN not set in .env");
    return [];
  }

  try {
    // Build URL with job IDs as repeated params
    const jobParams = SKILL_IDS.map(id => "jobs[]=" + id).join("&");
    const url = `${API_BASE}/projects/active/?${jobParams}&limit=50&sort_field=time_submitted&job_details=true&user_details=true`;

    const { data } = await axios.get(url, {
      headers: { "Freelancer-OAuth-V1": TOKEN },
      timeout: 15000,
    });

    if (data.status !== "success" || !data.result?.projects) {
      console.log("API response issue:", data.status, data.message);
      return [];
    }

    const projects = data.result.projects;
    const jobs = projects.map(p => {
      const skills = (p.jobs || []).map(j => j.name);

      // Build budget string
      let budget = "Not Mentioned";
      if (p.budget) {
        const curr = p.currency?.code || "USD";
        if (p.budget.minimum && p.budget.maximum) {
          budget = `$${p.budget.minimum} - $${p.budget.maximum} ${curr}`;
        } else if (p.budget.minimum) {
          budget = `$${p.budget.minimum}+ ${curr}`;
        }
      }

      // Bid count
      const bids = p.bid_stats?.bid_count !== undefined
        ? `${p.bid_stats.bid_count} bids`
        : "0 bids";

      // Verified status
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

    console.log(`API: ${jobs.length} projects matching your skills`);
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
