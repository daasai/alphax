"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MoreVertical } from "lucide-react";

export interface HistoryRowMenuItem {
  key: string;
  label: string;
  disabled?: boolean;
  hint?: string;
  onSelect: () => void;
}

/**
 * 行内操作菜单。转录里 Magnifi 的 ⋮ 是无语义自定义元素（09 §10 记录了自动化点不中）；
 * 这里刻意换成真正的 button + aria-haspopup/expanded + 方向键可达。
 */
export function HistoryRowMenu({
  label,
  items,
}: {
  label: string;
  items: HistoryRowMenuItem[];
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  function openAndFocus(index: number) {
    setOpen(true);
    requestAnimationFrame(() => itemRefs.current[index]?.focus());
  }

  function close(focusTrigger = true) {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  }

  function moveFocus(from: number, delta: number) {
    const enabled = items
      .map((item, i) => ({ item, i }))
      .filter(({ item }) => !item.disabled)
      .map(({ i }) => i);
    if (enabled.length === 0) return;
    const pos = enabled.indexOf(from);
    const next = enabled[(pos + delta + enabled.length) % enabled.length];
    itemRefs.current[next]?.focus();
  }

  const firstEnabled = items.findIndex((i) => !i.disabled);
  const lastEnabled = items.map((i) => !i.disabled).lastIndexOf(true);

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`「${label}」的更多操作`}
        onClick={() => (open ? close(false) : setOpen(true))}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            openAndFocus(firstEnabled < 0 ? 0 : firstEnabled);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            openAndFocus(lastEnabled < 0 ? 0 : lastEnabled);
          }
        }}
        className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
          open
            ? "bg-primary-fixed text-primary"
            : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
        }`}
      >
        <MoreVertical className="h-4 w-4" strokeWidth={1.75} />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={`「${label}」的操作`}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              close();
            }
          }}
          className="absolute right-0 top-8 z-20 w-40 overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest py-1 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)]"
        >
          {items.map((item, index) => (
            <button
              key={item.key}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              title={item.hint}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  moveFocus(index, 1);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  moveFocus(index, -1);
                } else if (e.key === "Tab") {
                  setOpen(false);
                }
              }}
              onClick={() => {
                item.onSelect();
                close();
              }}
              className="block w-full px-3 py-2 text-left text-xs text-on-surface hover:bg-surface-container-low disabled:cursor-not-allowed disabled:text-outline disabled:hover:bg-transparent"
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
