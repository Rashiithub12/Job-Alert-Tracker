require("dotenv").config();

const axios = require("axios");

const TOKEN = process.env.BOT_TOKEN;
const GROUP_ID = process.env.GROUP_ID;

const URL =
  `https://api.telegram.org/bot${TOKEN}/sendMessage`;

async function sendTelegram(message) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await axios.post(URL, {
        chat_id: GROUP_ID,
        text: message,
        disable_web_page_preview: true,
      });
      console.log("Telegram sent OK");
      return true;
    } catch (err) {
      const data = err.response?.data;
      if (data?.error_code === 429) {
        const wait = (data.parameters?.retry_after || 30) + 1;
        console.log(`Rate limited, waiting ${wait}s...`);
        await new Promise(r => setTimeout(r, wait * 1000));
      } else {
        console.log("Telegram Error:", data || err.message);
        return false;
      }
    }
  }
  console.log("Telegram failed after 3 retries");
  return false;
}

module.exports = sendTelegram;
