// Vercel Function: feedback Telegram. Token/chat id HANYA dari
// Environment Variables Vercel (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID),
// tidak pernah ada di repo/ZIP. Logika dipakai ulang dari server.js.
const { requestListener } = require('../server.js');

module.exports = (request, response) => requestListener(request, response);
