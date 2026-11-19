import type { BoardApplication, Stage } from "./stages";

/**
 * What the board shows: the applications in the API's order (oldest first),
 * and the ids of the cards moved on this page, newest first. Moving never
 * reorders `applications`, so a failed move can always fall back into its own
 * place, whatever else moved while its request was in flight.
 */
export interface BoardState {
  applications: BoardApplication[];
  moved: string[];
}

export function initialBoard(applications: BoardApplication[]): BoardState {
  return { applications, moved: [] };
}

/** A move starts: the card takes its new stage and goes to the top of it. */
export function startMove(state: BoardState, id: string, stage: Stage): BoardState {
  return {
    applications: state.applications.map((item) => (item.id === id ? { ...item, stage } : item)),
    moved: [id, ...state.moved.filter((movedId) => movedId !== id)],
  };
}

/** The PATCH succeeded: keep the card on top and take the server's fields. */
export function confirmMove(
  state: BoardState,
  id: string,
  change: Pick<BoardApplication, "stage" | "updated_at">,
): BoardState {
  return {
    ...state,
    applications: state.applications.map((item) => (item.id === id ? { ...item, ...change } : item)),
  };
}

/**
 * The PATCH failed: the card gets back its old stage and time. If it had not
 * been moved before, it drops out of `moved` and returns to its API position;
 * if it had, it goes back next to the moved cards that followed it then.
 */
export function failMove(state: BoardState, original: BoardApplication, movedBefore: string[]): BoardState {
  const moved = state.moved.filter((movedId) => movedId !== original.id);
  const at = movedBefore.indexOf(original.id);
  if (at !== -1) {
    const follower = movedBefore.slice(at + 1).find((movedId) => moved.includes(movedId));
    moved.splice(follower ? moved.indexOf(follower) : moved.length, 0, original.id);
  }
  return {
    applications: state.applications.map((item) =>
      item.id === original.id ? { ...item, stage: original.stage, updated_at: original.updated_at } : item,
    ),
    moved,
  };
}

/** Moved cards first, newest move first, then the rest in the API's order. */
export function boardOrder(state: BoardState): BoardApplication[] {
  const byId = new Map(state.applications.map((item) => [item.id, item]));
  const moved = state.moved.flatMap((id) => byId.get(id) ?? []);
  const movedIds = new Set(state.moved);
  return [...moved, ...state.applications.filter((item) => !movedIds.has(item.id))];
}
