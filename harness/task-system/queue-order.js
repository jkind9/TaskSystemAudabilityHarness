"use strict";
const { field, section, sessionId } = require("./lean-board.js");
const { laneId } = require("./queue-claim.js");

const authority = () => sessionId() || laneId() || "unnamed";
const compare = (a, b) => a.rank - b.rank || a.id.localeCompare(b.id, undefined, { numeric: true });

function owner(text) {
  const saved = field(text, "rank_owner");
  if (saved || !text.includes(". Changed: Rank ")) return saved;
  // Older boards kept the owner's words and rank in the item, before rank_owner existed.
  const direction = section(text, "Owner directions").split("\n").findLast(line => line.includes(". Changed: Rank "));
  const rank = direction?.match(/\. Changed: Rank \S+ at (-?\d+(?:\.\d+)?)(?: and remove wait .*)?$/);
  if (!rank || Number(rank[1]) !== Number(field(text, "rank"))) return "";
  const changedBy = field(text, "changed_by");
  return changedBy && changedBy !== "unknown" ? changedBy : "unnamed";
}

function rankConflict(all, item, rank, steer) {
  const proposed = { ...item, rank: Number(rank) };
  for (const guard of all) {
    if (guard.status !== "queued" || !guard.rankOwner) continue;
    if ((guard.lane && item.lane && guard.lane !== item.lane) || (guard.model && item.model && guard.model !== item.model)) continue;
    if (steer && guard.rankOwner === authority()) continue;
    const same = guard.id === item.id;
    const wasBefore = item.status === "queued" && compare(item, guard) < 0;
    if (steer || (same ? Number(rank) !== guard.rank : wasBefore !== (compare(proposed, guard) < 0))) {
      return "The owner's rank for " + guard.id + " is still pending. Only its owner session can change that order with --steer.";
    }
  }
  return "";
}

function claimConflict(item, sorted, eligible) {
  for (const peer of sorted) {
    if (peer.id === item.id) break;
    if ((item.rankOwner || peer.rankOwner) && peer.status === "queued" && eligible(peer)) {
      return "the owner's order puts " + peer.id + " before " + item.id;
    }
  }
  return "";
}

module.exports = { authority, compare, owner, rankConflict, claimConflict };
