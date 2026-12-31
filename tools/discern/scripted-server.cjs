'use strict';
// Answers the real Claude client from a script, for client-check.cjs. No model. It listens on this PC only, passes nothing
// on, and writes down every request. Another program's attempt to reach the internet through it is refused and logged.
// Usage: node scripted-server.cjs <port> <log file> <play> <markers as JSON>
const fs = require('node:fs');
const http = require('node:http');
const { PLAYS } = require('./client-plays.cjs');

const [port, log, name, words] = process.argv.slice(2), markers = JSON.parse(words), play = PLAYS[name], steps = {};
const write = entry => fs.appendFileSync(log, JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let count = 0;

/** Who is asking. The script puts a tag such as [[h1]] in the first message of the lead and of each helper. */
function actor(body) {
  const first = JSON.stringify(body.messages.slice(0, 2)), tag = /\[\[(\w+)\]\]/.exec(first);
  return body.tools?.length && tag ? tag[1] : 'other';
}
const parts = message => Array.isArray(message.content) ? message.content : [{ type: 'text', text: message.content }];

async function reply(body, res) {
  const who = actor(body), step = steps[who] = (steps[who] ?? -1) + 1, id = 'msg_' + String(++count).padStart(6, '0') + 'scripted', all = JSON.stringify(body);
  const lead = who === 'other' ? null : play[who]?.(step, body);
  const { content = [{ type: 'text', text: 'ok' }], context = 5000, wait = 0, output = 100 } = lead || {};
  // Every reply has figures of its own, so a sum that agrees cannot agree by chance.
  const usage = { input_tokens: 10 + count, cache_creation_input_tokens: 1000 + count, cache_read_input_tokens: context, output_tokens: output + count };
  write({ kind: 'reply', id, who, step, model: body.model, tools: (body.tools || []).map(t => t.name), found: Object.keys(markers).filter(key => all.includes(JSON.stringify(markers[key]).slice(1, -1))),
    last: parts(body.messages.at(-1)).map(p => p.type), said: content.map(c => c.name || c.type), system: who === 'other' ? JSON.stringify(body.system || '').slice(0, 160) : undefined, usage });
  res.on('close', () => { if (!res.writableFinished) write({ kind: 'cut', id }); });
  const send = data => res.write(`event: ${data.type}\ndata: ${JSON.stringify(data)}\n\n`);
  const message = { id, type: 'message', role: 'assistant', model: body.model, content: [], stop_reason: null, stop_sequence: null, usage: { ...usage, output_tokens: 1 } }, stop = content.some(c => c.type === 'tool_use') ? 'tool_use' : 'end_turn';
  const blocks = content.map((c, i) => c.type === 'tool_use' ? { id: `toolu_${id}_${i}`, ...c } : c);
  if (!body.stream) { await sleep(wait); res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify({ ...message, content: blocks, stop_reason: stop, usage })); }
  res.writeHead(200, { 'content-type': 'text/event-stream', 'request-id': 'req_' + id });
  send({ type: 'message_start', message });
  await sleep(wait);
  blocks.forEach((c, index) => {
    const tool = c.type === 'tool_use';
    send({ type: 'content_block_start', index, content_block: tool ? { ...c, input: {} } : { type: 'text', text: '' } });
    send({ type: 'content_block_delta', index, delta: tool ? { type: 'input_json_delta', partial_json: JSON.stringify(c.input) } : { type: 'text_delta', text: c.text } });
    send({ type: 'content_block_stop', index });
  });
  send({ type: 'message_delta', delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: usage.output_tokens } });
  send({ type: 'message_stop' });
  res.end();
  write({ kind: 'sent', id });
}

const server = http.createServer((req, res) => {
  let text = '';
  req.on('data', d => { text += d; }).on('end', () => {
    // A full address in the first line means the client took this server for a proxy to somewhere else.
    if (/^https?:/.test(req.url)) { write({ kind: 'OUTSIDE', to: req.url }); res.writeHead(403); return res.end(); }
    const key = req.headers['x-api-key'] || req.headers.authorization || '', at = req.url.split('?')[0];
    write({ kind: 'request', method: req.method, url: at, key: /^(Bearer )?invented-/.test(key) ? 'invented' : key ? 'ANOTHER KEY' : 'none' });
    if (req.method === 'POST' && at === '/v1/messages') return reply(JSON.parse(text), res).catch(error => { write({ kind: 'error', text: error.stack }); res.destroy(); });
    if (at === '/v1/messages/count_tokens') { res.setHeader('content-type', 'application/json'); return res.end('{"input_tokens":5000}'); }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end('{"type":"error","error":{"type":"not_found_error","message":"not scripted"}}');
  });
});
server.on('connect', (req, socket) => { write({ kind: 'OUTSIDE', to: req.url }); socket.end('HTTP/1.1 403 Forbidden\r\n\r\n'); });
server.listen(Number(port), '127.0.0.1', () => write({ kind: 'ready' }));
