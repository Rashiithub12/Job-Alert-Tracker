const axios = require("axios");
const cheerio = require("cheerio");

async function scrapeJobs() {
  try {
    const { data } = await axios.get(
      "https://www.freelancer.com/jobs/?sort=latest",
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept":
            "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
        timeout: 15000,
      }
    );

    const $ = cheerio.load(data);
    const jobs = [];

    $(".JobSearchCard-item").each((i, el) => {
      if (i >= 25) return false;

      const titleEl = $(el).find(
        ".JobSearchCard-primary-heading a"
      );

      const budgetEl = $(el).find(
        ".JobSearchCard-secondary-price"
      );

      const skillsEl = $(el).find(
        ".JobSearchCard-primary-tags a"
      );

      const skills = [];
      skillsEl.each((_, s) => {
        skills.push($(s).text().trim());
      });

      const descEl = $(el).find(
        ".JobSearchCard-primary-description"
      );
      const bidsEl = $(el).find(
        ".JobSearchCard-secondary-entry"
      );
      const verifiedEl = $(el).find(
        ".JobSearchCard-primary-heading-status"
      );

      jobs.push({
        title: titleEl.text().trim() || "No Title",
        link: titleEl.attr("href")
          ? "https://www.freelancer.com" +
            titleEl.attr("href")
          : "No Link",
        budget: budgetEl.text().replace(/\s+/g, " ").trim() || "Not Mentioned",
        skills,
        description: descEl.text().trim() || "",
        bids: bidsEl.text().trim() || "0 bids",
        verified: verifiedEl.text().trim() ? "Verified" : "Not Verified",
        postedTime: new Date().toISOString(),
      });
    });

    console.log(`Scraped ${jobs.length} jobs (fast mode)`);
    return jobs;

  } catch (err) {
    console.log("Scraper Error:", err.message);
    return [];
  }
}

module.exports = scrapeJobs;
