require("dotenv").config();

const axios = require("axios");

const TOKEN = process.env.BOT_TOKEN;
const GROUP_ID = process.env.GROUP_ID;

const URL =
  `https://api.telegram.org/bot${TOKEN}/sendMessage`;

async function sendTelegram(message) {

  try {

    const res = await axios.post(URL, {
      chat_id: GROUP_ID,
      text: message,
      parse_mode: "Markdown",
      disable_web_page_preview: true,
    });

    console.log("Telegram sent OK");

  } catch (err) {

    console.log(
      "Telegram Error:",
      err.response?.data || err.message
    );

  }
}

module.exports = sendTelegram;
