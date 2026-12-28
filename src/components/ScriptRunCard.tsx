import type { ReactElement } from "react";
import type { ScriptRunCard } from "../types";

/** Whether an approval's card is a {@link ScriptRunCard} (a sandbox command's whole-run approval). */
export function isScriptRunCard(card: unknown): card is ScriptRunCard {
  if (!card || typeof card !== "object") return false;
  const value = card as Partial<ScriptRunCard>;
  return typeof value.title === "string" && Array.isArray(value.changes) && Array.isArray(value.reads) && typeof value.command === "string";
}

function flagsText(flags: Record<string, string>): string {
  return Object.entries(flags)
    .filter(([name]) => name !== "from")
    .map(([name, value]) => (value === "true" ? name : `${name} ${value}`))
    .join(", ");
}

/**
 * The body of a script run's approval card: what the command will change (in plain words, with the arguments that
 * are written out, and a preview of any data file it applies), what it reads, and the command and scripts
 * themselves, collapsed. The buttons come from {@link ApprovalActions}.
 */
export function ScriptRunCardView({ card }: { card: ScriptRunCard }): ReactElement {
  const scripts = Object.entries(card.scripts ?? {});
  return (
    <div className="kaboo-script-card">
      <div className="kaboo-script-section-title">What it will change</div>
      <ul className="kaboo-script-changes">
        {card.changes.map((change, index) => (
          <li key={`${change.operation}-${index}`} className="kaboo-script-change">
            <span className="kaboo-script-change-name">{change.description ?? change.command}</span>
            {flagsText(change.flags) && <span className="kaboo-script-change-flags">{flagsText(change.flags)}</span>}
            {change.repeated && <span className="kaboo-script-change-repeat">may run many times (in a loop)</span>}
            {change.input && (
              <div className="kaboo-script-input">
                <div className="kaboo-script-input-title">
                  From {change.input.path}: {change.input.rows} {change.input.rows === 1 ? "row" : "rows"}
                </div>
                <pre className="kaboo-interrupt-pre kaboo-script-input-preview">{change.input.preview.join("\n")}</pre>
              </div>
            )}
          </li>
        ))}
      </ul>
      {card.reads.length > 0 && (
        <details className="kaboo-interrupt-details">
          <summary>What it reads ({card.reads.length})</summary>
          <ul className="kaboo-script-reads">
            {card.reads.map((read) => (
              <li key={read}>{read}</li>
            ))}
          </ul>
        </details>
      )}
      <details className="kaboo-interrupt-details">
        <summary>{scripts.length ? "The command and its script" : "The command"}</summary>
        <pre className="kaboo-interrupt-pre kaboo-script-source">{card.command}</pre>
        {scripts.map(([path, text]) => (
          <div key={path} className="kaboo-script-file">
            <div className="kaboo-script-file-name">{path}</div>
            <pre className="kaboo-interrupt-pre kaboo-script-source">{text}</pre>
          </div>
        ))}
      </details>
    </div>
  );
}
