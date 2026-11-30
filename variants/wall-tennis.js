/**
 * Wall-tennis: no volleys. After the wall, the ball must bounce once before
 * it is hit. Hitting it in the air loses the point.
 */
import { canHit } from "brick-cityball";
import { awardPoint, otherPlayer } from "./award.js";

const VOLLEY = "wall-tennis/volley";

/** @type {import("brick-cityball").Plugin} */
const plugin = {
  name: "wall-tennis",
  beforeAction(state, action) {
    if (action.type !== "swing") return action;
    const player = action.payload?.player;
    if (!canHit(state, player) || state.floorBounces > 0) return action;
    // The bots know the rule: they wait for the bounce and swing on a later tick.
    if (state.players.find((p) => p.id === player)?.bot) return null;
    // A person's legal swing with no bounce since the wall is a volley.
    return { type: VOLLEY, payload: { player } };
  },
  afterAction(state, action) {
    if (action.type !== VOLLEY) return state;
    return awardPoint(state, otherPlayer(state, action.payload.player), "volley");
  },
};

export const wallTennis = { name: "Wall-tennis (no volleys)", plugins: [plugin] };
