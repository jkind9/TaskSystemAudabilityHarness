'use strict';
// One Claude Code session in stream-json mode: the owner's messages go in on stdin at chosen moments,
// every event is kept in <dir>/<name>.events.jsonl, and each message's send time and event line are
// kept in <dir>/<name>.messages.json, so a grader can tell what the session had seen when it acted.
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { spawn } = require('node:child_process');

function usageLimit(event) {
  return event.type === 'result' && event.is_error && /hit your (?:\d+-hour|weekly) limit/i.test(event.result || '') ? event.result : null;
}

class Session {
  constructor({ bin, env, args, cwd, dir, name, extraArgs = [], wrapper, onEvent = () => {} }) {
    Object.assign(this, { bin, env, args: [...args, ...extraArgs], cwd, dir, name, wrapper, onEvent });
    this.messages = [];
    this.lines = 0;
    this.results = 0;
    this.lastResultLine = 0;
    this.lastEventAt = Date.now();
    this.sessionId = null;
    this.costUsd = null;
    this.modelUsage = null;
    this.unmetered = new Map();
    this.exited = null;
    this.init = null;
  }

  start() {
    const file = suffix => path.join(this.dir, this.name + suffix);
    this.events = fs.createWriteStream(file('.events.jsonl'), { flags: 'a' });
    const command = this.wrapper?.command(this.bin, this.args, this.cwd, 'internet') || [this.bin, ...this.args];
    this.child = spawn(command[0], command.slice(1), { cwd: this.cwd, env: this.env, windowsHide: true });
    this.child.stdout.setEncoding('utf8');
    this.child.stderr.setEncoding('utf8');
    let partial = '';
    this.child.stdout.on('data', chunk => {
      const parts = (partial + chunk).split('\n');
      partial = parts.pop();
      for (const line of parts) this.onLine(line);
    });
    let errors = '';
    this.child.stderr.on('data', chunk => {
      errors += chunk;
      const complete = errors.lastIndexOf('\n') + 1;
      if (complete) fs.appendFileSync(file('.err.txt'), this.redact(errors.slice(0, complete)));
      errors = errors.slice(complete);
    });
    this.child.stdin.on('error', error => { this.inputError = error.code; });
    this.child.on('error', error => { this.spawnError = error.code; });
    this.done = new Promise(resolve => this.child.on('close', (code, signal) => {
      if (partial) this.onLine(partial);
      if (errors) fs.appendFileSync(file('.err.txt'), this.redact(errors));
      this.exited = { code, signal, at: new Date().toISOString(), spawnError: this.spawnError || null };
      this.save();
      this.events.end(() => resolve(code));
    }));
    return this;
  }

  redact(value) {
    const secret = this.env.CLAUDE_CODE_OAUTH_TOKEN;
    return secret ? value.replaceAll(secret, '[REDACTED]') : value;
  }

  onLine(line) {
    const safe = this.redact(line);
    this.lines++;
    this.lastEventAt = Date.now();
    let e;
    try { e = JSON.parse(safe); } catch {
      this.events?.write(safe + '\n');
      return;
    }
    e.receivedAt = new Date(this.lastEventAt).toISOString();
    this.events?.write(JSON.stringify(e) + '\n');
    this.sessionId = this.sessionId || e.session_id || null;
    if (e.type === 'system' && e.subtype === 'init') this.init = e;
    if (e.type === 'user') {
      const message = this.messages.find(m => m.uuid === e.uuid);
      if (message) {
        message.ackLine = this.lines;
        message.ackAt = new Date(this.lastEventAt).toISOString();
      }
    }
    // Stream events repeat one request's usage for each content block, so key them by message ID.
    if (e.type === 'assistant' && e.message?.id && e.message.usage) this.unmetered.set(e.message.id, e.message.usage);
    if (e.type === 'result') {
      this.results++;
      this.costUsd = e.total_cost_usd ?? this.costUsd;
      this.modelUsage = e.modelUsage ?? this.modelUsage;
      this.unmetered.clear();
      this.lastResult = e;
      this.lastResultLine = this.lines;
      this.usageLimit ||= usageLimit(e);
    }
    this.onEvent(e, this.lines, this.lastEventAt);
  }

  send(text, tag = '') {
    if (this.exited || this.child.stdin.writableEnded || this.child.stdin.destroyed) return null;
    const uuid = randomUUID();
    const message = { tag, text, uuid, sentAt: new Date().toISOString(), eventLine: this.lines };
    this.messages.push(message);
    this.child.stdin.write(JSON.stringify({ type: 'user', uuid, message: { role: 'user', content: text } }) + '\n');
    this.save();
    return message;
  }

  /** One result can cover more than one acknowledged user input. */
  get atRest() {
    return !this.exited && this.lastResultLine > 0 &&
      this.messages.every(m => m.ackLine > m.eventLine && m.ackLine < this.lastResultLine);
  }

  save() {
    fs.writeFileSync(path.join(this.dir, this.name + '.messages.json'), JSON.stringify({
      sessionId: this.sessionId, costUsd: this.costUsd, modelUsage: this.modelUsage, results: this.results, lastResultLine: this.lastResultLine,
      exited: this.exited, inputError: this.inputError || null, messages: this.messages,
    }, null, 2));
  }

  close() { if (this.exited === null) this.child.stdin.end(); return this.done; }
  kill() {
    if (this.exited === null) {
      this.interrupted ||= !this.atRest;
      this.child.kill();
    }
    return this.done;
  }
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
/** Polls `test` every `every` ms until it returns a truthy value or `ms` pass; returns that value or null. */
async function until(test, ms, every = 2000) {
  const end = Date.now() + ms;
  for (;;) {
    const v = await test();
    if (v) return v;
    if (Date.now() > end) return null;
    await sleep(every);
  }
}

module.exports = { Session, sleep, until, usageLimit };
