"use strict";
// The away notice's channels. Each returns nothing on success and throws with a short reason.
//   WhatsApp: one HTTPS request to CallMeBot's free personal-use API.
//   Email: Gmail SMTP through the curl program, so no npm package. The app password reaches curl on
//          stdin (--config -), never on the command line, where the process list would show it.
//   File: appends the message as one JSON line; tests and probes use it in place of sending.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

async function whatsapp({ phone, apikey, url = "https://api.callmebot.com/whatsapp.php" }, text) {
  const query = "?phone=" + encodeURIComponent(phone) + "&text=" + encodeURIComponent(text) + "&apikey=" + encodeURIComponent(apikey);
  const response = await fetch(url + query, { signal: AbortSignal.timeout(30000) });
  const body = (await response.text()).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (!response.ok || /\berror\b|invalid/i.test(body)) throw new Error("CallMeBot answered " + response.status + (body ? ": " + body.slice(0, 120) : ""));
}

// A subject outside ASCII is sent as an RFC 2047 encoded word, as mail headers require.
const header = text => (/^[\x20-\x7e]*$/.test(text) ? text : "=?UTF-8?B?" + Buffer.from(text, "utf8").toString("base64") + "?=");

function email({ address, appPassword, url = "smtps://smtp.gmail.com:465" }, subject, body, dir) {
  const file = path.join(dir, "away-mail-" + process.pid + ".eml");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, ["From: " + address, "To: " + address, "Subject: " + header(subject), "Content-Type: text/plain; charset=utf-8", "", body].join("\r\n").replace(/\r?\n/g, "\r\n") + "\r\n");
  try {
    const config = 'user = "' + address + ":" + String(appPassword).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"\n';
    const r = spawnSync("curl", ["--silent", "--show-error", "--ssl-reqd", "--url", url, "--mail-from", address, "--mail-rcpt", address, "--upload-file", file, "--config", "-"],
      { input: config, encoding: "utf8", windowsHide: true, timeout: 60000 });
    if (r.error) throw new Error("curl could not start: " + r.error.message);
    if (r.status !== 0) throw new Error("curl exit " + r.status + ": " + (r.stderr || "").trim().slice(0, 160));
  } finally { fs.rmSync(file, { force: true }); }
}

function toFile(file, message) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, JSON.stringify(message) + "\n");
}

/** The channels a config names, each as { name, send(message) }. */
function channels(config, dir) {
  const list = [];
  if (config.whatsapp && config.whatsapp.phone && config.whatsapp.apikey) list.push({ name: "whatsapp", send: m => whatsapp(config.whatsapp, m.short) });
  if (config.email && config.email.address && config.email.appPassword) list.push({ name: "email", send: async m => email(config.email, m.subject, m.body, dir) });
  if (config.file) list.push({ name: "file", send: async m => toFile(config.file, m) });
  return list;
}

module.exports = { channels, header };
