import type { ReactElement, ReactNode } from "react";
import type { KabooEvent } from "../types";
import { ToolStatusIcon } from "./ToolRow";

const ICON: Record<NonNullable<KabooEvent["status"]>, "success" | "error" | "cancelled"> = {
  passed: "success",
  failed: "error",
  couldnt: "cancelled",
  stopped: "cancelled",
};

/**
 * The result row a run started by events opens with: one quiet line per event (icon and title), left-aligned and
 * not a bubble, because the message isn't the person's. `action` adds something after each line (a Details link).
 */
export function KabooEventRow({ events, action }: { events: KabooEvent[]; action?: (event: KabooEvent) => ReactNode }): ReactElement {
  return (
    <div className="kaboo-event-row" role="group" aria-label="Background results">
      {events.map((event) => (
        <div key={event.id} className="kaboo-event-line">
          {event.status ? <ToolStatusIcon status={ICON[event.status]} /> : null}
          <span className="kaboo-event-title">{event.title}</span>
          {action ? action(event) : null}
        </div>
      ))}
    </div>
  );
}

/** Under a person's message: the events that waited for them and went with it ("with 2 results: …"). */
export function KabooEventNote({ events, action }: { events: KabooEvent[]; action?: ReactNode }): ReactElement {
  return (
    <div className="kaboo-event-note">
      with {events.length === 1 ? "1 result" : `${events.length} results`}: {events.map((event) => event.title).join(", ")}
      {action ? <> · {action}</> : null}
    </div>
  );
}

/**
 * One piece of background work that's running, for a host's list of them: a spinner, what it is, when it started.
 * Presentational: the host knows where its tasks come from.
 */
export function KabooTaskRow({ label, startedAt, action }: { label: string; startedAt?: Date | string; action?: ReactNode }): ReactElement {
  const started = startedAt ? new Date(startedAt) : null;
  return (
    <div className="kaboo-task-row">
      <ToolStatusIcon status="running" />
      <span className="kaboo-task-label">{label}</span>
      {started ? (
        <time className="kaboo-task-time" dateTime={started.toISOString()}>
          started {started.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </time>
      ) : null}
      {action}
    </div>
  );
}
