const fs = require("fs");
const scrapeJobs = require("./scraper");
const sendTelegram = require("./telegram");
const setAlerts = require("./server");

let seenJobs = [];
let isRunning = false;

// Load seen jobs
if (fs.existsSync("seenJobs.json")) {
  seenJobs = JSON.parse(fs.readFileSync("seenJobs.json"));
}

// Limit memory
function trimSeenJobs() {
  if (seenJobs.length > 500) {
    seenJobs = seenJobs.slice(-500);
  }
}

// Main system runner
async function runSystem() {
  // Prevent overlapping runs
  if (isRunning) {
    console.log("Previous cycle still running, skipping...");
    return;
  }

  isRunning = true;
  const start = Date.now();

  try {
    console.log("\n--- Checking jobs:", new Date().toLocaleTimeString(), "---");

    const jobs = await scrapeJobs();
    console.log("Total scraped:", jobs.length);

    if (jobs.length === 0) {
      console.log("WARNING: 0 jobs scraped - site may be blocking or down");
      return;
    }

    const newAlerts = [];

    for (const job of jobs) {
      // Skip jobs older than 5 minutes (avoids resending old jobs after redeploy)
      const jobAge = (Date.now() - new Date(job.postedTime).getTime()) / 1000 / 60;
      if (jobAge > 5) continue;

      if (!seenJobs.includes(job.link)) {
        const desc = job.description
          ? job.description.substring(0, 150) + (job.description.length > 150 ? "..." : "")
          : "";

        const message =
`📌 ${job.title}
${desc ? "\n" + desc + "\n" : ""}
💰 ${job.budget}  |  🏷 ${job.bids}  |  ${job.verified === "Verified" ? "✅" : "⚠️"} ${job.verified}
🛠 ${job.skills.join(", ")}

🔗 ${job.link}
━━━━━━━━━━━━━━━`;

        await sendTelegram(message);

        seenJobs.push(job.link);
        newAlerts.push(job);

        console.log("NEW ALERT:", job.title);

        // Delay between messages to avoid Telegram rate limit
        await new Promise(r => setTimeout(r, 1500));
      }
    }

    if (newAlerts.length === 0) {
      console.log("No new jobs this cycle");
    }

    trimSeenJobs();
    fs.writeFileSync("seenJobs.json", JSON.stringify(seenJobs, null, 2));
    setAlerts(newAlerts);

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    console.log(`Cycle done in ${elapsed}s`);

  } catch (err) {
    console.log("SYSTEM ERROR:", err.message);
  } finally {
    isRunning = false;
  }
}

// Random delay between 50-70 seconds (~1 min)
function randomInterval() {
  return 50000 + Math.floor(Math.random() * 20000);
}

// Schedule next run with random delay
function scheduleNext() {
  const delay = randomInterval();
  console.log(`Next check in ${(delay / 1000).toFixed(0)}s`);
  setTimeout(async () => {
    await runSystem();
    scheduleNext();
  }, delay);
}

// On first run, load current jobs into seenJobs without sending (prevents duplicates after redeploy)
async function warmUp() {
  console.log("Warming up - loading existing jobs...");
  const jobs = await scrapeJobs();
  for (const job of jobs) {
    if (!seenJobs.includes(job.link)) {
      seenJobs.push(job.link);
    }
  }
  console.log(`Loaded ${seenJobs.length} existing jobs. Only NEW jobs from now on.`);
}

// Warm up first, then start polling
warmUp().then(() => scheduleNext());
