"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";

const NEAR_BOTTOM_PX = 220;

/**
 * 一次会话里可能挂载多个 AiMessage，但「回到最新」只应有一个。
 * 用模块级 owner 让最先挂载的实例负责渲染，其余实例渲染 null。
 */
let owner: object | null = null;
const listeners = new Set<() => void>();

function notify() {
  for (const l of listeners) l();
}

function claim(token: object) {
  if (!owner) {
    owner = token;
    notify();
  }
}

function release(token: object) {
  if (owner === token) {
    owner = null;
    notify();
  }
}

function findScrollParent(el: HTMLElement | null): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node) {
    const overflowY = getComputedStyle(node).overflowY;
    if (overflowY === "auto" || overflowY === "scroll") return node;
    node = node.parentElement;
  }
  return null;
}

export function ScrollToBottomFab() {
  const tokenRef = useRef<object>({});
  const anchorRef = useRef<HTMLSpanElement>(null);
  const scrollerRef = useRef<HTMLElement | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const token = tokenRef.current;
    const sync = () => setIsOwner(owner === token);
    listeners.add(sync);
    claim(token);
    sync();
    return () => {
      listeners.delete(sync);
      release(token);
    };
  }, []);

  useEffect(() => {
    if (!isOwner) return;
    const scroller = findScrollParent(anchorRef.current);
    scrollerRef.current = scroller;

    const read = () => {
      if (scroller) {
        const distance = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
        setVisible(distance > NEAR_BOTTOM_PX);
        return;
      }
      const distance =
        document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      setVisible(distance > NEAR_BOTTOM_PX);
    };

    read();
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);

    // 回答是分阶段长出来的：内容变高时也要重新判断是否已不在底部。
    const resizeObserver = new ResizeObserver(read);
    const mutationObserver = new MutationObserver(read);
    if (scroller) {
      resizeObserver.observe(scroller);
      for (const child of Array.from(scroller.children)) resizeObserver.observe(child);
      mutationObserver.observe(scroller, { childList: true, subtree: true });
    }

    return () => {
      target.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [isOwner]);

  const scrollToBottom = useCallback(() => {
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
      return;
    }
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  }, []);

  if (!isOwner) return null;

  return (
    <>
      <span ref={anchorRef} aria-hidden className="hidden" />
      {visible && (
        <button
          type="button"
          onClick={scrollToBottom}
          aria-label="回到最新"
          className="fixed bottom-28 right-6 z-30 inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-2 text-xs font-medium text-on-surface-variant shadow-[0_10px_15px_-3px_rgba(0,0,0,0.12)] transition-opacity hover:text-primary"
        >
          <ArrowDown className="h-3.5 w-3.5" />
          回到最新
        </button>
      )}
    </>
  );
}
