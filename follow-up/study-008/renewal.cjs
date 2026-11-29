'use strict';
const { execFileSync } = require('node:child_process');
const { setTimeout: wait } = require('node:timers/promises');
const { tmpdir } = require('node:os');

function enough(minutes, seconds) {
  return Number.isFinite(minutes) && minutes >= seconds / 60 + 22;
}

async function waitForLease(support, trialSeconds, latestStart, onState) {
  const minutes = () => support.load('profile').token().minutesLeft;
  if (enough(minutes(), trialSeconds)) return null;
  let nextStatus = 0;
  while (Date.now() < latestStart) {
    if (Date.now() >= nextStatus) {
      let status;
      try {
        status = JSON.parse(execFileSync(support.ready.tools.bin, ['auth', 'status', '--json'], {
          cwd: tmpdir(), encoding: 'utf8', windowsHide: true, timeout: 20000, stdio: ['ignore', 'pipe', 'ignore'] }));
      } catch { return 'Claude sign-in status unavailable'; }
      if (!status.loggedIn) return 'Claude sign-in required';
      onState({ at: new Date().toISOString(), waiting: true, minutes: Math.floor(minutes()) });
      nextStatus = Date.now() + 300000;
    }
    if (enough(minutes(), trialSeconds)) {
      onState({ at: new Date().toISOString(), waiting: false });
      return null;
    }
    await wait(Math.min(60000, Math.max(1, latestStart - Date.now())));
  }
  return 'shared deadline while waiting for the signed-in session to renew';
}

module.exports = { enough, waitForLease };
