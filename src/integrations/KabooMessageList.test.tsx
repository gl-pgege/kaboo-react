import { describe, it, expect, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { KabooMessageList, VIRTUALIZE_AFTER } from "./KabooMessageList";

const rows = (ids: string[]) =>
  ids.map((id) => (
    <div key={id} data-testid="row" data-id={id}>
      {id}
    </div>
  ));
const ids = (count: number, prefix = "m") => Array.from({ length: count }, (_, i) => `${prefix}${i}`);

/** A scroll container like CopilotKit's: scrolls vertically and has a height. */
function scroller(): HTMLElement {
  const el = document.createElement("div");
  el.style.overflowY = "auto";
  for (const [name, value] of [["clientHeight", 600], ["offsetHeight", 600], ["offsetWidth", 400]] as const) {
    Object.defineProperty(el, name, { configurable: true, value });
  }
  document.body.appendChild(el);
  return el;
}

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

describe("KabooMessageList", () => {
  it("draws every row and the interrupt in order while the thread is short", () => {
    const parent = scroller();
    render(<KabooMessageList elements={rows(["a", "b", "c"])} interrupt={<div data-testid="interrupt" />} />, {
      container: parent,
    });
    expect(screen.getAllByTestId("row").map((row) => row.dataset.id)).toEqual(["a", "b", "c"]);
    expect(screen.getByTestId("interrupt")).toBeTruthy();
    expect(screen.getByTestId("copilot-message-list").className).toContain("copilotKitMessages");
  });

  it("draws every row when virtualizing is off, however long the thread", () => {
    const parent = scroller();
    render(<KabooMessageList elements={rows(ids(VIRTUALIZE_AFTER + 30))} virtualize={false} />, { container: parent });
    expect(screen.getAllByTestId("row")).toHaveLength(VIRTUALIZE_AFTER + 30);
  });

  it("virtualizes a long thread, drawing only the rows near the view", () => {
    const parent = scroller();
    render(<KabooMessageList elements={rows(ids(VIRTUALIZE_AFTER + 30))} />, { container: parent });
    const drawn = screen.getAllByTestId("row");
    expect(drawn.length).toBeGreaterThan(0);
    expect(drawn.length).toBeLessThan(VIRTUALIZE_AFTER + 30);
  });

  it("keeps each row's slot when a row is inserted before it, so heights stay with their rows", () => {
    const parent = scroller();
    const before = ids(VIRTUALIZE_AFTER + 30);
    const { rerender } = render(<KabooMessageList elements={rows(before)} />, { container: parent });
    const drawn = () => screen.getAllByTestId("row");
    const slotOf = (id: string) => drawn().find((row) => row.dataset.id === id)?.parentElement;
    // Two drawn rows: the card goes in between them.
    const [first, second] = drawn().map((row) => row.dataset.id!);
    const index = before.indexOf(second);
    const slot = slotOf(second);
    expect(slot?.dataset.index).toBe(String(index));

    const after = [...before.slice(0, index), "card", ...before.slice(index)];
    rerender(<KabooMessageList elements={rows(after)} />);

    // Keyed by row, the row after the card keeps its own slot (and with it its
    // measured height and resize observer), one place further down. Keyed by
    // position, that slot would have been handed to the card.
    expect(slotOf(second)).toBe(slot);
    expect(slotOf(second)?.dataset.index).toBe(String(index + 1));
    const card = slotOf("card");
    if (card) expect(card.dataset.index).toBe(String(index));
    expect(slotOf(first) ?? null).not.toBe(slot);
  });

  it("does not virtualize without a scroll container, as when the chat is hidden", () => {
    render(<KabooMessageList elements={rows(ids(VIRTUALIZE_AFTER + 30))} />);
    expect(screen.getAllByTestId("row")).toHaveLength(VIRTUALIZE_AFTER + 30);
  });
});
