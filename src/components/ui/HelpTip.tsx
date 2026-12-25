"use client";

import { useState } from "react";

export function HelpTip({ text, wide = false }: { text: string; wide?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onClick={() => setShow(!show)}
        className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full border border-[color:var(--muted)] text-[10px] text-[color:var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent-strong)]"
        aria-label="Ayuda"
      >
        ?
      </button>
      {show && (
        <div className={`absolute bottom-full left-1/2 mb-2 ${wide ? "w-64" : "w-56"} -translate-x-1/2 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] px-3 py-2 text-xs text-[color:var(--muted)] shadow-lg z-10`}>
          {text}
        </div>
      )}
    </span>
  );
}
