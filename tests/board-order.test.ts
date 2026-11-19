import { describe, it, expect } from "vitest";
import {
  boardOrder,
  confirmMove,
  failMove,
  initialBoard,
  startMove,
  type BoardState,
} from "../services/core/app/jobs/[id]/applications/boardOrder.ts";
import type { BoardApplication, Stage } from "../services/core/app/jobs/[id]/applications/stages.ts";

// The board's card order while moves are in flight. Pure logic, so these tests
// need no running services.

function application(id: string, stage: Stage): BoardApplication {
  return {
    id,
    candidate_id: `c-${id}`,
    candidate_name: `Candidate ${id}`,
    candidate_email: `${id}@example.test`,
    job_id: "job",
    stage,
    created_at: "2026-11-01T00:00:00.000Z",
    updated_at: "2026-11-01T00:00:00.000Z",
  };
}

function column(state: BoardState, stage: Stage): string[] {
  return boardOrder(state)
    .filter((item) => item.stage === stage)
    .map((item) => item.id);
}

describe("board order", () => {
  it("puts a moved card at the top of its new column", () => {
    let board = initialBoard([application("a", "applied"), application("b", "interview")]);
    board = startMove(board, "a", "interview");
    board = confirmMove(board, "a", { stage: "interview", updated_at: "2026-11-19T10:00:00.000Z" });
    expect(column(board, "interview")).toEqual(["a", "b"]);
    expect(column(board, "applied")).toEqual([]);
  });

  it("puts a card whose move failed back where it was", () => {
    const start = initialBoard(["x", "y", "a", "z"].map((id) => application(id, "applied")));
    const original = start.applications[2];
    let board = startMove(start, "a", "offer");
    board = failMove(board, original, start.moved);
    expect(column(board, "applied")).toEqual(["x", "y", "a", "z"]);
    expect(column(board, "offer")).toEqual([]);
  });

  it("keeps a newer move on top when an older overlapping move fails", () => {
    // A is first in Applied and moves to Interview; while that request is in
    // flight, C moves into Applied; then A's request fails.
    let board = initialBoard([application("a", "applied"), application("b", "applied"), application("c", "offer")]);
    const original = board.applications[0];
    const movedBeforeA = board.moved;
    board = startMove(board, "a", "interview");
    board = startMove(board, "c", "applied");
    board = failMove(board, original, movedBeforeA);
    board = confirmMove(board, "c", { stage: "applied", updated_at: "2026-11-19T10:00:00.000Z" });
    expect(column(board, "applied")).toEqual(["c", "a", "b"]);
    expect(column(board, "interview")).toEqual([]);
  });

  it("restores a failed card between its original neighbours after other moves", () => {
    const ids = ["x0", "x1", "x2", "x3", "x4", "a", "x6"];
    let board = initialBoard([...ids.map((id) => application(id, "applied")), application("b", "offer")]);
    const original = board.applications[5];
    const movedBeforeA = board.moved;
    board = startMove(board, "a", "hired");
    board = startMove(board, "b", "interview");
    board = failMove(board, original, movedBeforeA);
    expect(column(board, "applied")).toEqual(ids);
    expect(column(board, "interview")).toEqual(["b"]);
  });

  it("returns a card moved earlier to its place among moved cards when a later move fails", () => {
    let board = initialBoard(["a", "b", "c"].map((id) => application(id, "applied")));
    board = startMove(board, "a", "screening");
    board = startMove(board, "b", "screening");
    // Screening now shows b, a. Moving a again fails while c also moves.
    const original = board.applications[0];
    const movedBeforeRetry = board.moved;
    board = startMove(board, "a", "offer");
    board = startMove(board, "c", "screening");
    board = failMove(board, original, movedBeforeRetry);
    expect(column(board, "screening")).toEqual(["c", "b", "a"]);
    expect(column(board, "offer")).toEqual([]);
  });
});
