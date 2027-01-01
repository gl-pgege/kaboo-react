import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import type { CopilotChatUserMessageProps } from "@copilotkit/react-core/v2";
import { KabooUserMessage } from "./KabooUserMessage";
import { MessageMetaContext } from "../context/MessageMeta";
import { KabooSlotsProvider } from "../context/KabooSlots";

const message = {
  id: "m1",
  role: "user",
  content: [
    { type: "text", text: "Why did @Revenue drop?" },
    {
      type: "image",
      source: { type: "url", value: "https://example.com/chart.png", mimeType: "image/png" },
      metadata: { filename: "chart.png" },
    },
  ],
} as unknown as CopilotChatUserMessageProps["message"];

describe("KabooUserMessage", () => {
  it("renders in CopilotKit's own message, with each reference once", () => {
    const { container } = render(
      <MessageMetaContext.Provider value={{ m1: { references: [{ id: "r1", name: "Revenue" }] } }}>
        <KabooUserMessage message={message} />
      </MessageMetaContext.Provider>,
    );

    const wrapper = container.querySelector('[data-message-id="m1"]');
    expect(wrapper?.className).toContain("copilotKitUserMessage");
    expect(wrapper?.className).toContain("kaboo-user-message");

    expect(container.querySelectorAll(".kaboo-chip-attachment")).toHaveLength(1);
    expect(container.querySelectorAll("img")).toHaveLength(1);

    const inline = container.querySelector(".kaboo-msg-chip-inline");
    expect(inline?.textContent).toBe("Revenue");
    expect(inline?.parentElement?.textContent).toBe("Why did Revenue drop?");
  });

  const passed = { id: "task:7", kind: "task.finished", title: "Checks passed for draft 3", status: "passed" as const };

  it("shows a message that opened a run events started as a quiet result row, not a bubble", () => {
    const opening = { id: "event:1", role: "user", content: "Background results (from the system, not from the person):\n- Checks passed" } as unknown as CopilotChatUserMessageProps["message"];
    const { container } = render(
      <MessageMetaContext.Provider value={{ "event:1": { role: "event", events: [passed] } }}>
        <KabooUserMessage message={opening} />
      </MessageMetaContext.Provider>,
    );
    expect(container.querySelector(".kaboo-user-message")).toBeNull();
    expect(container.querySelector(".kaboo-event-row")?.textContent).toBe("Checks passed for draft 3");
  });

  it("notes the results a person's message took with it, and lets the host word both", () => {
    const { container } = render(
      <MessageMetaContext.Provider value={{ m1: { deliveredEvents: [passed] } }}>
        <KabooUserMessage message={message} />
      </MessageMetaContext.Provider>,
    );
    expect(container.querySelector(".kaboo-event-note")?.textContent).toBe("with 1 result: Checks passed for draft 3");

    const opening = { id: "event:2", role: "user", content: "…" } as unknown as CopilotChatUserMessageProps["message"];
    const hosted = render(
      <KabooSlotsProvider value={{ eventRow: ({ events, withMessage }) => <span className="mine">{withMessage ? "with" : "row"}:{events.length}</span> }}>
        <MessageMetaContext.Provider value={{ "event:2": { role: "event", events: [passed] } }}>
          <KabooUserMessage message={opening} />
        </MessageMetaContext.Provider>
      </KabooSlotsProvider>,
    );
    expect(hosted.container.querySelector(".mine")?.textContent).toBe("row:1");
  });
});
