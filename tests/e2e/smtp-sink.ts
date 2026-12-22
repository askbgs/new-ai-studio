import { createServer } from "node:http";
import { simpleParser } from "mailparser";
import { SMTPServer } from "smtp-server";

/** Accepts real SMTP mail during tests and serves it over HTTP: GET /?to=address */
const inbox: { to: string; subject: string; text: string }[] = [];

new SMTPServer({
  disabledCommands: ["STARTTLS", "AUTH"],
  onData(stream, _session, callback) {
    simpleParser(stream).then((m) => {
      const to = Array.isArray(m.to) ? m.to[0] : m.to;
      inbox.push({ to: to?.value[0].address ?? "", subject: m.subject ?? "", text: m.text ?? "" });
      callback();
    }, callback);
  },
}).listen(2525);

createServer((req, res) => {
  const to = new URL(req.url ?? "/", "http://sink").searchParams.get("to");
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(inbox.filter((m) => !to || m.to === to)));
}).listen(2580);
