// Vercel Function: proxy 4 tool Online (header/favicon/SSL/safety).
// Logika sama persis dengan mode lokal — dipakai ulang dari server.js,
// bukan duplikasi. Tanpa secret; anti-SSRF + consent di server.js.
const { requestListener } = require('../server.js');

module.exports = (request, response) => requestListener(request, response);
