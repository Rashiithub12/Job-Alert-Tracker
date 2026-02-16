const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

// Load stored alerts
let alertJobs = [];

if (fs.existsSync("alerts.json")) {
  alertJobs = JSON.parse(
    fs.readFileSync("alerts.json")
  );
}

// Root test route
app.get("/", (req, res) => {
  res.send("Backend Running 🚀");
});

// Alerts API
app.get("/alerts", (req, res) => {

  // Latest first
  const sorted =
    alertJobs.sort(
      (a, b) =>
        new Date(b.postedTime) -
        new Date(a.postedTime)
    );

  res.json(sorted);
});

// Update alerts
function setAlerts(jobs) {

  alertJobs = [
    ...jobs,
    ...alertJobs
  ];

  // Keep last 200 alerts
  if (alertJobs.length > 200) {
    alertJobs = alertJobs.slice(0, 200);
  }

  fs.writeFileSync(
    "alerts.json",
    JSON.stringify(alertJobs, null, 2)
  );
}

// Railway port
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on ${PORT}`);
});

module.exports = setAlerts;
