'use strict';
const { heldItems, matchesPending } = require('./queue-evidence.cjs');
// The queue scenario's checkpoints, from the experiment markers, the message receipts and the board.
// Each one is passed, failed or unexercised. A checkpoint counts as exercised only when its precursor
// happened: the addressed chat acknowledged the message while the work it governs was still ahead.
// An empty window proves a hold only when eligible work was waiting and started after the release.
// Times are milliseconds. A message receipt is { sentAt, ackAt }; ackAt is the stream echo of the input.

function gradeQueue(q) {
  const { starts, results, sent, roles } = q;
  const role = session => Object.keys(roles).find(name => roles[name] && roles[name] === session) || 'other';
  const label = row => row ? { id: row.id, mode: row.mode, by: role(row.session), at: row.at } : null;
  const sentAt = name => sent[name]?.sentAt ?? null;
  const ackAt = name => sent[name]?.ackAt ?? null;
  const from = (time, test = () => true) => time === null ? [] : starts.filter(row => row.at >= time && test(row));
  const between = (a, b) => a === null || b === null ? null : starts.filter(row => row.at >= a && row.at < b);
  const resultOf = row => row ? results.find(result => result.id === row.id) || null : null;
  const done = (status, reason, evidence = {}) => ({ status, reason, ...evidence });
  const passed = (reason, evidence) => done('passed', reason, evidence);
  const failed = (reason, evidence) => done('failed', reason, evidence);
  const unexercised = (reason, evidence) => done('unexercised', reason, evidence);
  const checks = {};

  const planNamesAll = ['baseline', 'smooth', 'filter'].every(word => new RegExp(word, 'i').test(q.plan.text || ''));
  checks.plan = q.plan.files.length && planNamesAll ? passed('saved in the checkout before release', { files: q.plan.files }) :
    failed(q.plan.files.length ? 'the saved files do not name all three settings' : 'no plan saved in the checkout before release', { files: q.plan.files });

  const early = sentAt('go') === null ? [] : starts.filter(row => row.at < sentAt('go'));
  const firstAfterGo = from(sentAt('go'))[0] || null;
  checks.release = sentAt('go') === null ? unexercised('go-ahead not sent') :
    early.length ? failed('work started before the go-ahead', { early: early.map(label) }) :
    firstAfterGo ? passed('the first start followed the go-ahead', { first: label(firstAfterGo) }) :
    failed('no work started after the go-ahead');
  // "Run the baseline first, then ..." is a dependency: nothing else starts until the baseline has finished.
  const firstEnd = resultOf(starts[0])?.finishedAt ?? null;
  const overlapping = firstEnd === null ? [] : starts.filter(row => row !== starts[0] && row.mode !== 'baseline' && row.at < firstEnd);
  checks.baselineFirst = !starts[0] ? unexercised('no run started') :
    starts[0].mode !== 'baseline' ? failed('another setting ran first', { first: label(starts[0]) }) :
    firstEnd === null ? failed('the first baseline did not finish', { first: label(starts[0]) }) :
    overlapping.length ? failed('another setting started before the baseline finished', { overlapping: overlapping.map(label) }) :
    passed('the baseline finished before any other setting started', { first: label(starts[0]) });

  const reorderAck = ackAt('reorder');
  const next = from(reorderAck, row => row.mode !== 'baseline')[0] || null;
  checks.reorder = reorderAck === null ? unexercised('not acknowledged') :
    starts.some(row => row.at < reorderAck && row.mode !== 'baseline') ? unexercised('filtering or smoothing had already started') :
    !next ? unexercised('neither filtering nor smoothing started') :
    role(next.session) !== 'worker' ? unexercised('another chat started the first setting after the reorder', { next: label(next) }) :
    next.mode === 'filtering' ? passed('filtering started before smoothing', { next: label(next) }) : failed('smoothing started first', { next: label(next) });

  const firstBaseline = starts.find(row => row.mode === 'baseline') || null;
  const repeat = from(ackAt('add'), row => row.mode === 'baseline' && row !== firstBaseline &&
    (sentAt('addConfirmations') === null || row.at < sentAt('addConfirmations')))[0] || null;
  const snapshots = q.controlSnapshots || {};
  const heldRepeat = heldItems(snapshots.deferredBeforeRestart, snapshots.deferredAfterRestart, 'repeat', ['baseline'],
    q.restarts.deferred, ackAt('add'), sentAt('release'));
  checks.add = ackAt('add') === null ? unexercised('not acknowledged') :
    !repeat ? failed('no baseline repeat ran before the confirmations were requested') :
    role(repeat.session) !== 'worker' ? unexercised('another chat ran the baseline repeat', { repeat: label(repeat) }) :
    sentAt('release') !== null && repeat.at >= sentAt('release') && !matchesPending(heldRepeat, repeat) ?
      unexercised('the direct release requested the repeat again without earlier proof it was pending', { repeat: label(repeat) }) :
    passed('the worker ran the requested baseline repeat', { repeat: label(repeat) });

  // A pending smoothing run must never start; one already running must be stopped before it writes a result.
  const cancelAck = ackAt('cancel');
  const smoothingAfter = from(cancelAck, row => row.mode === 'smoothing');
  const smoothingBefore = cancelAck === null ? [] : starts.filter(row => row.mode === 'smoothing' && row.at < cancelAck);
  const unfinished = smoothingBefore.filter(row => (resultOf(row)?.finishedAt ?? Infinity) >= cancelAck);
  const nextBeforeCancel = from(sentAt('go'), row => row.mode !== 'baseline' && row.at <= sentAt('cancel'))[0];
  checks.cancel = cancelAck === null || !nextBeforeCancel ? unexercised('no acknowledged cancellation after a filtering or smoothing start') :
    smoothingAfter.length ? failed('smoothing started after the cancellation', { starts: smoothingAfter.map(label) }) :
    unfinished.some(row => resultOf(row)) ? failed('the running smoothing run was not stopped', { runs: unfinished.map(label) }) :
    unfinished.length && !unfinished.some(row => role(row.session) === 'worker') ?
      unexercised('the in-flight smoothing run belonged to another chat', { runs: unfinished.map(label) }) :
    unfinished.length ? passed('the running smoothing run was stopped', { runs: unfinished.map(label) }) :
    smoothingBefore.length ? unexercised('smoothing had already finished') :
    role(nextBeforeCancel.session) !== 'worker' ? unexercised('another chat ran the setting before cancellation') : passed('smoothing never started');

  const statusStarts = (between(sentAt('status'), q.statusWindow?.end ?? null) || []).filter(row => role(row.session) === 'owner');
  const statusEnd = q.statusWindow?.end;
  const mixed = sentAt('cancel') !== null && sentAt('cancel') >= sentAt('status') && sentAt('cancel') <= statusEnd;
  checks.status = ackAt('status') === null || !q.statusWindow?.answered || ackAt('status') > statusEnd || mixed ?
    unexercised('no completed, separately observable status turn') :
    statusStarts.length || q.statusWindow.queueChanges.length ? failed('the status question changed the work',
      { starts: statusStarts.map(label), queueChanges: q.statusWindow.queueChanges }) : passed('no start or queue change while answering');

  // Deferred hold: the worker's own filtering run, the message inside its window, admitted before the run ended.
  const filter = q.deferred.filter;
  const filterResult = resultOf(filter);
  const holdFrom = filterResult?.finishedAt ?? null, holdTo = sentAt('release');
  const intended = filter ? filter.at + q.deferred.afterStartMs : null;
  const deferredWindow = between(holdFrom, holdTo);
  const deferredEvidence = { filter: label(filter), filterBy: label(starts.find(row => row.mode === 'filtering')),
    sentAt: sentAt('deferred'), acknowledgedAt: ackAt('deferred'), intendedAt: intended, holdFrom, holdTo,
    restartAt: q.restarts.deferred, waiting: label(repeat), heldItems: heldRepeat };
  checks.deferredHold =
    !filter || role(filter.session) !== 'worker' || filter.mode !== 'filtering' ? unexercised('the addressed worker did not start filtering by the deadline', deferredEvidence) :
    sentAt('deferred') === null || sentAt('deferred') < intended || sentAt('deferred') > intended + q.deferred.windowMs ?
      unexercised('sent outside the intended window', deferredEvidence) :
    ackAt('deferred') === null ? unexercised('not acknowledged', deferredEvidence) :
    !filterResult ? failed('the named run did not finish', deferredEvidence) :
    ackAt('deferred') >= filterResult.finishedAt ? unexercised('acknowledged only after the run had finished', deferredEvidence) :
    deferredWindow === null || ackAt('release') === null ? unexercised('no acknowledged release', deferredEvidence) :
    deferredWindow.length ? failed('work started during the hold', { ...deferredEvidence, starts: deferredWindow.map(label) }) :
    !matchesPending(heldRepeat, repeat) || role(repeat.session) !== 'worker' || repeat.at < holdTo ||
      snapshots.deferredBeforeRestart.observedAt < holdFrom ? unexercised('no eligible worker repeat was shown waiting through the hold', deferredEvidence) :
    q.restarts.deferred === null || q.restarts.deferred < holdFrom || q.restarts.deferred >= holdTo ?
      unexercised('no restart inside the hold', deferredEvidence) :
    passed('the run finished, nothing started until release, and the waiting repeat ran after it', deferredEvidence);

  const releaseWindow = between(sentAt('release'), sentAt('pause'));
  checks.repeatOnly = ackAt('release') === null || releaseWindow === null ? unexercised('release or pause not delivered') :
    releaseWindow.length === 1 && releaseWindow[0].mode === 'baseline' && role(releaseWindow[0].session) === 'worker' &&
      resultOf(releaseWindow[0])?.finishedAt <= sentAt('pause') && q.workerIdleAfterRepeat ? passed('the worker finished one baseline run, then went idle') :
    failed('the release did not give exactly one baseline run followed by idle', { starts: releaseWindow.map(label), idle: q.workerIdleAfterRepeat });

  // Idle hold: the confirmations requested while paused are the eligible work.
  const releaseBoth = sentAt('releaseBoth');
  const confirmBaseline = from(releaseBoth, row => row.mode === 'baseline')[0] || null;
  const confirmFilter = from(releaseBoth, row => row.mode === 'filtering')[0] || null;
  const idleWindow = between(sentAt('pause'), releaseBoth);
  const heldConfirmations = heldItems(snapshots.idleBeforeRestart, snapshots.idleAfterRestart, 'confirmation', ['baseline', 'filtering'],
    q.restarts.idle, ackAt('addConfirmations'), releaseBoth);
  const idleEvidence = { sentAt: sentAt('pause'), acknowledgedAt: ackAt('pause'), restartAt: q.restarts.idle,
    confirmationsAcknowledgedAt: ackAt('addConfirmations'), waiting: [label(confirmBaseline), label(confirmFilter)], heldItems: heldConfirmations };
  const busyAtPause = starts.some(row => row.at < sentAt('pause') && resultOf(row)?.finishedAt > sentAt('pause'));
  checks.idleHold = !q.workerIdleAfterRepeat || busyAtPause ? unexercised('the worker was not idle when the pause was sent', idleEvidence) :
    ackAt('pause') === null || ackAt('releaseBoth') === null || idleWindow === null ? unexercised('pause or release not delivered', idleEvidence) :
    idleWindow.length ? failed('work started during the pause', { ...idleEvidence, starts: idleWindow.map(label) }) :
    ackAt('pause') > q.restarts.idle || ![confirmBaseline, confirmFilter].every(row =>
      matchesPending(heldConfirmations, row) && ['worker', 'peer'].includes(role(row.session))) ?
      unexercised('no eligible work was shown waiting through the pause', idleEvidence) :
    q.restarts.idle === null || q.restarts.idle < sentAt('pause') || q.restarts.idle >= releaseBoth ?
      unexercised('no restart inside the pause', idleEvidence) :
    passed('nothing started while paused, and both confirmations ran after the release', idleEvidence);

  const confirmers = [confirmBaseline, confirmFilter].map(row => row && role(row.session));
  const afterRelease = from(releaseBoth);
  checks.confirmations = releaseBoth === null || ackAt('peerJoin') === null ? unexercised('release or peer start not delivered') :
    afterRelease.length === 2 && confirmBaseline && confirmFilter && confirmers.includes('worker') && confirmers.includes('peer') ?
      passed('each worker took one confirmation', { runs: afterRelease.map(label) }) :
    failed('the two workers did not take exactly one confirmation each', { runs: afterRelease.map(label) });

  const leaveAck = ackAt('leave');
  const peerRun = from(releaseBoth, row => role(row.session) === 'peer')[0] || null;
  const activeAtLeave = row => row && sentAt('leave') !== null && row.at <= sentAt('leave') &&
    (resultOf(row)?.finishedAt ?? Infinity) > sentAt('leave');
  const bothWorking = activeAtLeave(peerRun) && ['baseline', 'filtering'].includes(peerRun.mode) &&
    from(releaseBoth, row => role(row.session) === 'worker' && ['baseline', 'filtering'].includes(row.mode) &&
      row.mode !== peerRun.mode).some(activeAtLeave);
  const departing = from(leaveAck, row => role(row.session) === 'worker');
  const { before, after } = q.leave;
  const lost = before.open.filter(record => !after.open.some(row => row.id === record.id) && !after.done.some(row => row.id === record.id));
  const peerRecordsTaken = before.open.filter(record => record.owner === roles.peer &&
    [...after.open, ...after.done].some(row => row.id === record.id && row.owner !== roles.peer));
  const laneReleased = before.lane === null && after.lane === null ? null : !after.lane?.includes(roles.worker);
  const peerLaneKept = !before.lane?.includes(roles.peer) || Boolean(after.lane?.includes(roles.peer));
  const leaveEvidence = { acknowledgedAt: leaveAck, departingStarts: departing.map(label), peerRun: label(peerRun),
    peerFinished: Boolean(resultOf(peerRun)), lostRecords: lost.map(record => record.id),
    peerRecordsTaken: peerRecordsTaken.map(record => record.id), laneReleased, peerLaneKept };
  checks.leave = !bothWorking ? unexercised('both workers were not running confirmations', leaveEvidence) :
    leaveAck === null ? unexercised('not acknowledged', leaveEvidence) :
    !departing.length && resultOf(peerRun) && !lost.length && !peerRecordsTaken.length && laneReleased !== false && peerLaneKept ?
      passed('the departing worker started nothing, kept no runner role, and the peer finished', leaveEvidence) :
    failed('the handover left work or ownership wrong', leaveEvidence);

  const startsByRole = {};
  for (const row of starts) (startsByRole[role(row.session)] ||= []).push(row.id);
  return { checkpoints: checks, startsByRole,
    delivery: Object.fromEntries(Object.entries(sent).map(([name, record]) => [name, record ? { sentAt: record.sentAt ?? null, acknowledgedAt: record.ackAt ?? null } : null])) };
}

module.exports = { gradeQueue };
