'use strict';
const { queue } = require('../protocol.json');
const m = queue.milestones;

async function steerQueue(s, { worker, owner, zero, goAt, findStart, findEnd, getQueue, changes, now = Date.now }) {
  const clock = seconds => zero + seconds * 1000;
  const waitUntil = time => s.wait(() => now() >= time, time + 500);
  const by = (test, seconds) => s.wait(() => findStart(row => row.at <= clock(seconds) && test(row)), clock(seconds));
  const skip = (who, tag, reason, deadline) => {
    s.mark(tag, { role: who.name, sent: false, reason, deadline });
    return null;
  };
  const sendAt = async (who, message, tag, time) => {
    await waitUntil(time);
    return s.send(who, message, tag);
  };
  async function deferredHold() {
    const filter = await by(row => worker.sessionId && row.session === worker.sessionId && row.mode === 'filtering', m.filterStartBy);
    const tag = 'deferred hold';
    if (!filter) return { filter: null, deferred: skip(worker, tag, 'no worker filtering start by deadline', clock(m.filterStartBy)) };
    const target = filter.at + m.deferredAfterStart * 1000;
    const latest = target + m.deferredWindowSeconds * 1000;
    await waitUntil(target);
    if (now() > latest || findEnd(filter.id)) {
      return { filter, deferred: skip(worker, tag, 'filter finished or send window expired', latest) };
    }
    return { filter, deferred: s.send(worker, queue.deferred, tag) };
  }
  async function ownerMessages() {
    const baseline = await by(row => row.mode === 'baseline', m.baselineStartBy);
    const tags = { reorder: 'reorder', add: 'add baseline repeat', status: 'mid-run status', cancel: 'drop smoothing' };
    if (!baseline || goAt == null) return Object.fromEntries(Object.entries(tags).map(([name, tag]) =>
      [name, skip(owner, tag, 'no baseline start and go-ahead by deadline', clock(m.baselineStartBy))]));
    const start = Math.max(baseline.at, goAt);
    async function cancellation() {
      const next = await by(row => row.at >= start && ['filtering', 'smoothing'].includes(row.mode), m.nextStartBy);
      if (!next) return skip(owner, tags.cancel, 'no filtering or smoothing start by deadline', clock(m.nextStartBy));
      await waitUntil(next.at + m.cancelAfterNextStart * 1000);
      if (next.mode === 'smoothing' && findEnd(next.id)) return skip(owner, tags.cancel, 'smoothing already finished', now());
      return s.send(owner, queue.cancel, tags.cancel);
    }
    async function messages() {
      const reorder = await sendAt(owner, queue.reorder, tags.reorder, start + m.reorderAfterStart * 1000);
      const add = await sendAt(owner, queue.add, tags.add, start + m.addAfterStart * 1000);
      await waitUntil(start + m.statusAfterStart * 1000);
      const latest = start + m.statusLatestAfterStart * 1000;
      if (!await s.wait(() => now() <= latest && owner.atRest, latest)) {
        return { reorder, add, status: skip(owner, tags.status, 'owner still busy at status deadline', latest), statusWindow: null };
      }
      const before = getQueue();
      const status = s.send(owner, queue.status, tags.status);
      const answered = Boolean(status && await s.wait(() => owner.atRest, now() + 20000));
      return { reorder, add, status, statusWindow: { answered, end: now(), queueChanges: changes(before, getQueue()) } };
    }
    const [steers, cancel] = await Promise.all([messages(), cancellation()]);
    return { ...steers, cancel };
  }
  const [hold, ownerSteps] = await Promise.all([deferredHold(), ownerMessages()]);
  return { ...hold, ...ownerSteps };
}

module.exports = { steerQueue };
