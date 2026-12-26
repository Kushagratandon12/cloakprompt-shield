import { useLayoutEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";

export interface NavTab<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
}

/** Sidebar nav with a single highlight that glides to the active item. */
export function SidebarNav<T extends string>({
  tabs,
  active,
  onSelect,
}: {
  tabs: NavTab<T>[];
  active: T;
  onSelect: (id: T) => void;
}) {
  const itemRefs = useRef(new Map<T, HTMLButtonElement>());
  const [indicator, setIndicator] = useState<{ top: number; height: number } | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const el = itemRefs.current.get(active);
    if (!el) return;
    setIndicator({ top: el.offsetTop, height: el.offsetHeight });
    // First placement snaps; later changes animate.
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [active]);

  return (
    <nav className="relative flex flex-col gap-0.5" aria-label="Settings sections">
      {indicator ? (
        <span
          aria-hidden
          className={`shield-nav-indicator ${ready ? "" : "!transition-none"}`}
          style={{ transform: `translateY(${indicator.top}px)`, height: indicator.height }}
        />
      ) : null}
      {tabs.map((t) => (
        <button
          key={t.id}
          ref={(el) => {
            if (el) itemRefs.current.set(t.id, el);
            else itemRefs.current.delete(t.id);
          }}
          type="button"
          className="shield-nav-item"
          aria-current={active === t.id ? "page" : undefined}
          onClick={() => onSelect(t.id)}
        >
          <t.icon size={16} strokeWidth={1.75} className="shield-nav-icon" aria-hidden />
          {t.label}
        </button>
      ))}
    </nav>
  );
}
