const axios = require("axios");
const cheerio = require("cheerio");

// Category pages to scrape - these match your team's core skills
const CATEGORIES = [
  "data-entry",
  "virtual-assistant",
  "lead-generation",
  "data-mining",
  "data-processing",
  "customer-service",
  "customer-support",
  "web-scraping",
  "email-marketing",
  "transcription",
  "human-resources",
  "data-collection",
];

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Accept":
    "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
};

function parseJobs($) {
  const jobs = [];

  $(".JobSearchCard-item").each((i, el) => {
    if (i >= 10) return false;

    const titleEl = $(el).find(
      ".JobSearchCard-primary-heading a"
    );
    const budgetEl = $(el).find(
      ".JobSearchCard-secondary-price"
    );
    const skillsEl = $(el).find(
      ".JobSearchCard-primary-tags a"
    );
    const descEl = $(el).find(
      ".JobSearchCard-primary-description"
    );
    const bidsEl = $(el).find(
      ".JobSearchCard-secondary-entry"
    );
    const verifiedEl = $(el).find(
      ".JobSearchCard-primary-heading-status"
    );

    const skills = [];
    skillsEl.each((_, s) => {
      skills.push($(s).text().trim());
    });

    const link = titleEl.attr("href")
      ? "https://www.freelancer.com" + titleEl.attr("href")
      : "No Link";

    jobs.push({
      title: titleEl.text().trim() || "No Title",
      link,
      budget: budgetEl.text().replace(/\s+/g, " ").trim() || "Not Mentioned",
      skills,
      description: descEl.text().trim() || "",
      bids: bidsEl.text().trim() || "0 bids",
      verified: verifiedEl.text().trim() ? "Verified" : "Not Verified",
      postedTime: new Date().toISOString(),
    });
  });

  return jobs;
}

async function scrapeJobs() {
  try {
    const allJobs = [];
    const seenLinks = new Set();

    // Scrape 3 random categories each cycle to spread requests
    const shuffled = [...CATEGORIES].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 3);

    for (const category of selected) {
      try {
        const url = `https://www.freelancer.com/jobs/${category}/?sort=latest`;
        const { data } = await axios.get(url, {
          headers: HEADERS,
          timeout: 15000,
        });

        const $ = cheerio.load(data);
        const jobs = parseJobs($);

        for (const job of jobs) {
          if (!seenLinks.has(job.link)) {
            seenLinks.add(job.link);
            allJobs.push(job);
          }
        }

        console.log(`${category}: ${jobs.length} jobs`);
      } catch (err) {
        console.log(`${category}: error - ${err.message}`);
      }
    }

    console.log(`Scraped ${allJobs.length} jobs from [${selected.join(", ")}]`);
    return allJobs;

  } catch (err) {
    console.log("Scraper Error:", err.message);
    return [];
  }
}

module.exports = scrapeJobs;
