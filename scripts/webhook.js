const http = require("http");
const VERIFY_TOKEN = process.env.WA_VERIFY_TOKEN;

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname !== "/webhook") {
      res.writeHead(404);
      return res.end();
    }

    if (req.method === "GET") {
      const ok =
        url.searchParams.get("hub.mode") === "subscribe" &&
        url.searchParams.get("hub.verify_token") === VERIFY_TOKEN;
      res.writeHead(ok ? 200 : 403);
      return res.end(ok ? url.searchParams.get("hub.challenge") : "");
    }

    if (req.method === "POST") {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        console.log(body);
        res.writeHead(200);
        res.end();
      });
    }
  })
  .listen(3000);
