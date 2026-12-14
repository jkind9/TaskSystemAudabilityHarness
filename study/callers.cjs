'use strict';

const count = value => value ?? 1;

function callers(display, exportCount = count) {
  return { display, exportRow: value => [exportCount(value)] };
}

const screen = value => String(count(value));
module.exports = {
  reused: callers(screen),
  alternative: callers(value => value == null ? '1' : String(value)),
  wrapper: callers(value => screen(value)),
  broken: callers(screen, value => value || 1),
  extended: callers(value => 'Count ' + screen(value)),
  leaked: callers(value => 'Count ' + screen(value), value => 'Count ' + screen(value)),
};
