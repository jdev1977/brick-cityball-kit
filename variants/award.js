/**
 * Give a point to a player, the way the engine does: score it, record why,
 * make the winner the next server and pause before the next serve. Shared by
 * the variants that add their own ways to lose a point.
 */
import { POINT_PAUSE_TICKS } from "brick-cityball";

export function awardPoint(state, winner, reason, pointsToWin = 11) {
  const score = { ...state.score, [winner]: (state.score[winner] ?? 0) + 1 };
  return {
    ...state,
    score,
    lastPoint: { winner, reason },
    server: winner,
    phase: score[winner] >= pointsToWin ? "over" : "point",
    pauseTicks: POINT_PAUSE_TICKS,
  };
}

/** The other player's id. */
export function otherPlayer(state, id) {
  return state.players[0].id === id ? state.players[1].id : state.players[0].id;
}
