'use strict';

const fs = require('node:fs');
const path = require('node:path');

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const h = text => String(text ?? '').replace(/[&<>"']/g, c => entities[c]);
const n = value => value.toLocaleString('en-US');
const clock = time => new Date(time).toLocaleTimeString('en-GB', { hour12: false });
const date = time => new Date(time).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const shortSession = id => id && id.length > 12 ? id.slice(0, 8) + '…' : id;
const stateNames = { taken: 'Claimed', queued: 'Queued', skipped: 'Skipped', proposed: 'Proposed', recorded: 'Result saved', done: 'Done' };
const finished = item => item.status === 'done';

function elapsed(seconds) {
  const total = Math.round(seconds);
  const hours = Math.floor(total / 3600), mins = Math.floor(total % 3600 / 60), secs = total % 60;
  if (hours) return hours + 'h ' + mins + 'm';
  return mins ? mins + 'm ' + secs + 's' : secs + 's';
}

function link(dir, file, label) {
  if (!file) return '';
  const relative = path.relative(dir, file).split(path.sep).map(encodeURIComponent).join('/');
  return `<a href="./${h(relative)}">${h(label)}</a>`;
}

function eventList(events) {
  if (!events.length) return '';
  return '<ol class="events" aria-label="Task history">' + events.map(e =>
    `<li><time title="${h(date(e.time))}">${clock(e.time)}</time><strong>${h(e.label)}</strong>` +
    (e.session ? `<small>Session <code title="${h(e.session)}">${h(shortSession(e.session))}</code></small>` : '') +
    (e.note ? `<small>${h(e.note)}</small>` : '') + '</li>').join('') + '</ol>';
}

function trials(runs) {
  if (!runs?.length) return '';
  const rows = runs.map(r => {
    const roles = r.roles.map(role => role.name + (role.requests === null ? '' : ' · ' + n(role.requests) + ' requests'));
    const count = r.requests === null ? '' : n(r.requests) + ' requests overall';
    const raw = r.raw === null ? 'Unrecorded' : (r.lowerBound ? '≥ ' : '') + n(r.raw);
    const result = [r.status, r.passed !== null && r.of !== null ? r.passed + '/' + r.of + ' checks' : ''].filter(Boolean).join(' · ');
    return `<tr><th scope="row">${h(r.name || 'Run')}<small>${h(r.model)}</small></th>` +
      `<td>${roles.length ? roles.map(h).join('<br>') : 'Roles unrecorded'}<small>${h(count)}</small></td>` +
      `<td>${r.seconds === null ? 'Unrecorded' : elapsed(r.seconds)}</td><td>${raw}</td><td>${h(result || 'Unrecorded')}</td></tr>`;
  }).join('');
  return `<div class="trial-wrap" tabindex="0" role="region" aria-label="Recorded runs"><table><caption>Runs in the result file</caption>
    <thead><tr><th scope="col">Run / model</th><th scope="col">Participants</th><th scope="col">Elapsed</th><th scope="col">Raw tokens</th><th scope="col">Outcome</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

function details(item, dir) {
  const fact = (label, value) => value ? `<div><dt>${label}</dt><dd>${h(value)}</dd></div>` : '';
  const proof = item.evidence;
  const sourceLinks = [link(dir, item.itemFile, 'Queue item'), link(dir, item.record, 'Task record'), link(dir, proof?.file, 'Result file')];
  const recordCost = item.raw === null ? '' : n(item.raw) + ' raw tokens in the task window, including cache reads and writes.';
  const shared = item.shared.length ? 'An owning session also held ' + item.shared.join(', ') + ' during this window. Its token counts can overlap.' : '';
  const left = /^none\.?$/i.test(item.left || '') ? '' : item.left;
  return `<div class="detail">${eventList(item.events)}
    <dl>${fact('Finding', item.summary)}${fact('Result verdict', item.status === 'recorded' && item.verdict)}${fact('Decision', item.reason)}${fact('Check', item.check)}
    ${fact('Goal', !item.summary && item.goal)}${fact('Plan', !item.check && item.plan)}${fact('Prerequisites', item.waits)}
    ${fact('Owning session', item.session)}${fact('Assigned lane', item.lane)}${fact('Requested model', item.model)}
    ${fact('Task usage', recordCost)}${fact('Shared usage', shared)}${fact('Left over', left)}</dl>
    ${trials(proof?.runs)}
    <div class="sources">${sourceLinks.filter(Boolean).join('')}
    ${proof?.hash ? `<span title="${h(proof.hash)}">Recorded SHA-256 <code>${h(proof.hash.slice(0, 12))}</code></span>` : ''}
    ${proof && !proof.file ? '<span>Result file unavailable on this checkout</span>' : ''}
    ${proof?.changed ? '<span>Result file changed since finish</span>' : ''}</div></div>`;
}

function runOutcome(runs) {
  if (!runs?.length) return '';
  const first = runs[0];
  const score = first.passed !== null && first.of !== null && runs.every(r => r.passed === first.passed && r.of === first.of)
    ? ' · ' + first.passed + '/' + first.of + (runs.length === 1 ? ' checks' : ' each') : '';
  return n(runs.length) + (runs.length === 1 ? ' run' : ' runs') + score;
}

function taskRow(item, dir, multiDay) {
  const event = item.events[0];
  const stamp = event ? (multiDay ? date(event.time) + ' · ' : '') + clock(event.time) : '';
  const status = finished(item) && item.verdict ? item.verdict : stateNames[item.status] || item.status;
  const tone = item.status === 'taken' || ['failed', 'inconclusive', 'not-adopted'].includes(status) ? 'amber' : finished(item) ? 'green' : 'quiet';
  const runs = item.evidence?.runs || [];
  const roles = [...new Set(runs.flatMap(r => r.roles.map(role => role.name)))];
  const owner = item.session ? 'Session ' + shortSession(item.session) : 'No recorded owner';
  const duration = item.seconds !== null ? elapsed(item.seconds) : item.minutes !== null ? '≈ ' + n(item.minutes) + ' min' : null;
  const metered = item.priced !== null || item.raw !== null;
  let cost = item.status === 'taken' ? 'Meter pending' : 'Usage unmetered';
  if (item.priced !== null) cost = n(item.priced) + ' priced tokens';
  else if (item.raw !== null) cost = n(item.raw) + ' raw tokens';
  const hasClaim = item.task || event;
  return `<li><details class="task"><summary>
    <span class="identity"><span class="item-ref">${h(item.id)}${item.task ? ' / #' + h(item.task) : ''}</span>
    <strong>${h(item.title)}</strong>${event ? `<small>${h(event.label)} ${stamp}</small>` : ''}</span>
    <span class="owner"><b>${h(owner)}</b><small>${h(roles.length ? 'In receipts · ' + roles.join(' + ') : item.lane ? 'Assigned lane · ' + item.lane : '')}</small></span>
    <span class="meter"><b>${duration || (item.status === 'taken' ? 'Finish pending' : 'Time unrecorded')}</b><small>${hasClaim ? cost : ''}</small>
    ${metered && item.shared.length ? '<small class="overlap">Shared window</small>' : ''}</span>
    <span class="result"><span class="outcome ${tone}">${h(status)}</span><small>${h(runOutcome(runs))}</small></span><span class="expand" aria-hidden="true"></span>
  </summary>${details(item, dir)}</details></li>`;
}

function timeMap(dated, dir) {
  const start = dated[0].at;
  const end = dated.reduce((latest, i) => Math.max(latest, i.events.at(-1).time), start);
  const span = end - start, multiDay = date(start) !== date(end);
  const divisions = span ? Math.min(4, dated.length) : 0;
  const ticks = Array.from({ length: divisions + 1 }, (_, i) => {
    const fraction = divisions ? i / divisions : 0;
    const at = start + span * fraction;
    return `<span class="tick" style="top:${100 * fraction}%"><time>${clock(at)}</time>${multiDay ? '<small>' + date(at) + '</small>' : ''}</span>`;
  }).join('');
  const wires = dated.map(item => `<i class="wire" data-fraction="${span ? (item.at - start) / span : 0}"></i>`).join('');
  return `<div class="period">${date(start)}${multiDay ? ' – ' + date(end) : ''} <span>·</span> ${clock(start)}–${clock(end)} board time</div>
    <div class="column-head" aria-hidden="true"><span>Clock ↓</span><div><span>Task</span><span>Worker</span><span>Time &amp; usage</span><span>Result</span></div></div>
    <div class="map"><div class="scale" aria-hidden="true">${ticks}</div><div class="wires" aria-hidden="true">${wires}</div>
    <ol class="tracks" aria-label="Tasks in time order">${dated.map(i => taskRow(i, dir, multiDay)).join('')}</ol></div>`;
}

function group(id, title, list, dir) {
  if (!list.length) return '';
  const dated = list.filter(i => i.at !== null), undated = list.filter(i => i.at === null);
  const done = list.filter(finished), metered = done.filter(i => i.priced !== null || i.raw !== null);
  const counts = [list.length + (list.length === 1 ? ' item' : ' items'), done.length + ' finished', ...['taken', 'queued', 'proposed', 'skipped', 'recorded'].map(state => {
    const count = list.filter(i => i.status === state).length;
    if (state === 'recorded' && count) return count + (count === 1 ? ' result saved' : ' results saved');
    return count && count + ' ' + stateNames[state].toLowerCase();
  })].filter(Boolean);
  return `<section class="group" id="${id}"><div class="group-title"><h2>${title}</h2><span>${counts.join(' · ')}</span></div>
    ${dated.length ? timeMap(dated, dir) : ''}
    ${undated.length ? `<h3>No recorded time</h3><ul class="undated">${undated.map(i => taskRow(i, dir, false)).join('')}</ul>` : ''}
    ${done.length ? `<p class="coverage">Claude task usage recorded for <b>${metered.length} of ${done.length}</b> finished items.</p>` : ''}</section>`;
}

// The clock stays linear when a task expands. Only the right-hand labels move to make room.
function drawMaps() {
  for (const chart of document.querySelectorAll('.map')) {
    const wires = chart.querySelector('.wires'), scale = chart.querySelector('.scale');
    const labels = chart.querySelectorAll('.tracks > li > details > summary');
    const draw = () => {
      const top = chart.getBoundingClientRect().top;
      const start = scale.getBoundingClientRect().top - top;
      Array.from(wires.children).forEach((line, i) => {
        const from = start + Number(line.dataset.fraction) * scale.clientHeight;
        const box = labels[i].getBoundingClientRect();
        const dy = box.top - top + box.height / 2 - from, dx = wires.clientWidth;
        line.style.top = from + 'px';
        line.style.width = Math.hypot(dx, dy) + 'px';
        line.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
      });
    };
    new ResizeObserver(draw).observe(chart);
    chart.addEventListener('toggle', draw, true);
    draw();
  }
}

function render({ project, goal, list }, dir) {
  const current = list.filter(i => !i.archived), history = list.filter(i => i.archived);
  const css = fs.readFileSync(path.join(__dirname, 'queue-flow.css'), 'utf8');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Queue flow map · ${h(project)}</title><style>${css}</style></head><body><main>
<header><div class="mast"><span>${h(project)}</span><nav aria-label="Jump to queue">${current.length ? '<a href="#current">Current queue</a>' : ''}${history.length ? '<a href="#history">History</a>' : ''}</nav></div>
<h1>Queue flow map</h1>${goal ? `<p class="goal">${h(goal)}</p>` : ''}</header>
${list.length ? '<div class="guide"><p>Time runs down the left. Open a task to follow its handoffs, checks and result.</p><details><summary>How time and tokens are counted</summary><p>Elapsed time spans the recorded task start and finish. Priced tokens express Claude usage in equivalent uncached input tokens. A shared window means the same session held several tasks at once, so their token counts can overlap. The Claude meter includes subagent activity. Individual roles and raw run totals come from the result files. A ≥ marks a lower bound.</p></details></div>' : '<p>No queue items recorded.</p>'}
${group('current', 'Current queue', current, dir)}${group('history', 'Queue history', history, dir)}
${list.length ? '<footer>This snapshot uses saved board records. Run <code>task.js queue flow</code> to refresh it.</footer>' : ''}
</main><script>(${drawMaps.toString()})();</script></body></html>\n`;
}

module.exports = { render };
