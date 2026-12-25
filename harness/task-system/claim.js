"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { tasks, frontOf } = require("./board.js");

// A Codex worker may inherit the Claude session that launched it.
const sessionId = (env = process.env) => env.CODEX_SESSION_ID || env.CODEX_THREAD_ID || env.CLAUDE_CODE_SESSION_ID || "";
const ownerOf = text => (frontOf(text).match(/^session:[ \t]*["']?([^"'\s]*)/m) || [])[1] || "";
const owns = (session, owner) => !session || !owner || owner === session;

// A concurrent begin can reserve the next number before it publishes its record.
function claimId(taskRoot) {
  const dir = path.join(taskRoot, ".ids");
  const numbers = tasks(taskRoot).map(task => parseInt(task.id, 10)).filter(Number.isFinite);
  fs.mkdirSync(dir, { recursive: true });
  for (let next = Math.max(-1, ...numbers) + 1; ; next++) {
    const id = String(next).padStart(2, "0");
    try {
      fs.mkdirSync(path.join(dir, id));
      return id;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
}

module.exports = { sessionId, ownerOf, owns, claimId };
