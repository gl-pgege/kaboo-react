import { isValidElement, useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useVirtualizer, type Virtualizer } from "@tanstack/react-virtual";

/** How many rendered elements a thread has before {@link KabooMessageList} virtualizes it. */
export const VIRTUALIZE_AFTER = 50;

/** The class names CopilotKit's own message list carries, so its styles still apply. */
const LIST_CLASS = "copilotKitMessages cpk:flex cpk:flex-col";

function scrollParent(node: HTMLElement | null): HTMLElement | null {
  for (let el = node?.parentElement ?? null; el; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === "auto" || overflowY === "scroll") && el.clientHeight > 0) return el;
  }
  return null;
}

const keyOf = (element: ReactNode, index: number): string =>
  isValidElement(element) && element.key != null ? String(element.key) : `kaboo-row-${index}`;

const atBottom = (el: HTMLElement) => el.scrollHeight - el.scrollTop - el.clientHeight <= 2;

/** Props for {@link KabooMessageList}. */
export interface KabooMessageListProps {
  /** The rendered rows, as CopilotKit hands them to its `children` render prop. Each carries a stable key. */
  elements: ReactNode[];
  /** The open interrupt, drawn after the rows. */
  interrupt?: ReactNode;
  /** Extra class names for the list. */
  className?: string;
  /** Virtualize after this many rows; `false` never virtualizes. Defaults to {@link VIRTUALIZE_AFTER}. */
  virtualize?: number | false;
}

/**
 * The message list {@link KabooMessageView} draws in place of CopilotKit's.
 *
 * Long threads are virtualized, keyed by each row's own key rather than its
 * position. CopilotKit's list keyed row heights by position, so a row inserted
 * mid-list (a card added before a finished turn's answer, a run error, an
 * app's activity message) handed every later row its neighbour's height and
 * stopped resize tracking on the row after it: rows overlapped and gaps
 * opened. Keyed by row, a height and its resize tracking stay with their row
 * wherever it moves. It keeps CopilotKit's scroll container and its
 * pin-to-bottom behaviour, and the class names its styles target.
 *
 * @example
 * ```tsx
 * import { CopilotChatMessageView } from "@copilotkit/react-core/v2";
 * import { KabooMessageList } from "@pgege/kaboo-react/copilotkit";
 *
 * function Messages(props: { messages: [] }) {
 *   return (
 *     <CopilotChatMessageView messages={props.messages}>
 *       {({ messageElements, interruptElement }) => (
 *         <KabooMessageList elements={messageElements} interrupt={interruptElement} />
 *       )}
 *     </CopilotChatMessageView>
 *   );
 * }
 * ```
 */
export function KabooMessageList({ elements, interrupt, className, virtualize = VIRTUALIZE_AFTER }: KabooMessageListProps) {
  const root = useRef<HTMLDivElement>(null);
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  const [margin, setMargin] = useState(0);
  useLayoutEffect(() => {
    setScroller(scrollParent(root.current));
  }, []);
  const on = virtualize !== false && scroller !== null && elements.length > virtualize;

  // Heights measured so far, by row key, for the estimate of rows not yet drawn.
  const measured = useRef({ total: 0, sizes: new Map<string, number>() });
  const keys = useRef<string[]>([]);
  keys.current = elements.map(keyOf);
  const estimateSize = useCallback(() => {
    const { total, sizes } = measured.current;
    return sizes.size > 0 ? Math.max(1, Math.round(total / sizes.size)) : 100;
  }, []);
  const measureElement = useCallback((el: Element) => {
    const height = el.getBoundingClientRect().height;
    const key = keys.current[Number((el as HTMLElement).dataset.index)];
    if (height > 0 && key !== undefined) {
      const { total, sizes } = measured.current;
      measured.current.total = total - (sizes.get(key) ?? 0) + height;
      sizes.set(key, height);
    }
    return height;
  }, []);

  const virtualizer: Virtualizer<HTMLElement, Element> = useVirtualizer({
    count: on ? elements.length : 0,
    getScrollElement: () => scroller,
    getItemKey: (index) => keys.current[index] ?? index,
    estimateSize,
    measureElement,
    overscan: 5,
    scrollMargin: margin,
    initialRect: { width: 0, height: 600 },
  });
  // While the reader is at the bottom, CopilotKit's pin keeps them there; moving
  // the scroll position for a row's growth too would fight it.
  virtualizer.shouldAdjustScrollPositionOnItemSizeChange = (item, _delta, instance) =>
    !(scroller && atBottom(scroller)) && item.start < (instance.scrollOffset ?? 0) + (instance.scrollAdjustments ?? 0);

  // Where the list starts inside the scroll container (anything drawn above it).
  useLayoutEffect(() => {
    if (!on || !scroller || !root.current) return;
    const top = root.current.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    if (Math.abs(top - margin) > 1) setMargin(top);
  });

  // A new thread starts at its end, as CopilotKit's list did.
  const firstKey = keys.current[0];
  const threadRef = useRef(firstKey);
  useLayoutEffect(() => {
    if (threadRef.current === firstKey) return;
    threadRef.current = firstKey;
    measured.current = { total: 0, sizes: new Map() };
    if (on && elements.length) virtualizer.scrollToIndex(elements.length - 1, { align: "end" });
  }, [firstKey, on, elements.length, virtualizer]);

  return (
    <div ref={root} data-copilotkit data-testid="copilot-message-list" className={className ? `${LIST_CLASS} ${className}` : LIST_CLASS}>
      {on ? (
        <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
          {virtualizer.getVirtualItems().map((item) => (
            <div
              key={item.key}
              data-index={item.index}
              ref={virtualizer.measureElement}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                transform: `translateY(${item.start - margin}px)`,
              }}
            >
              {elements[item.index]}
            </div>
          ))}
        </div>
      ) : (
        elements
      )}
      {interrupt}
    </div>
  );
}
