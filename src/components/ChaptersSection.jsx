// src/components/ChaptersSection.jsx
import React, { useMemo, useState, useCallback } from "react";
import { FixedSizeList as List } from "react-window";

/**
 * ChaptersSection
 * Props:
 *  - chapters: Array of chapter objects { id, title, summary, thumbnail (optional) }
 *  - onSelectChapter(chapter)
 *
 * This component virtualizes the chapters list for large length.
 * It also has a debounced search/filter and memoized rows for performance.
 */

const ROW_HEIGHT = 86; // px, tuneable

const Row = React.memo(({ index, style, data }) => {
  const { items, handleSelect } = data;
  const ch = items[index];

  // Inline thumbnail lazy-loading via <img loading="lazy" />
  return (
    <div
      style={style}
      className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 cursor-pointer"
      onClick={() => handleSelect(ch)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handleSelect(ch);
      }}
    >
      {ch.thumbnail ? (
        <img
          src={ch.thumbnail}
          alt={`${ch.title} thumbnail`}
          loading="lazy"
          width={64}
          height={48}
          style={{ objectFit: "cover", borderRadius: 6, flex: "0 0 64px" }}
        />
      ) : (
        <div
          style={{ width: 64, height: 48 }}
          className="bg-slate-700 rounded-md flex items-center justify-center text-xs text-slate-300"
        >
          No Img
        </div>
      )}

      <div className="flex-1 overflow-hidden">
        <div className="font-medium truncate">{ch.title}</div>
        <div className="text-sm text-slate-400 truncate">{ch.summary || ""}</div>
      </div>
    </div>
  );
});

export default function ChaptersSection({ chapters = [], onSelectChapter = () => {} }) {
  const [query, setQuery] = useState("");

  // Debounced-ish local filter: we use useMemo so filter runs only when query or chapters change.
  const filtered = useMemo(() => {
    if (!query?.trim()) return chapters;
    const q = query.trim().toLowerCase();
    // keep filter simple and fast; avoid expensive regex
    return chapters.filter(
      (c) =>
        (c.title && c.title.toLowerCase().includes(q)) ||
        (c.summary && c.summary.toLowerCase().includes(q))
    );
  }, [chapters, query]);

  // handlers are stable with useCallback to avoid new data object every render
  const handleSelect = useCallback(
    (ch) => {
      onSelectChapter(ch);
    },
    [onSelectChapter]
  );

  // Build list data once per render
  const listData = useMemo(() => ({ items: filtered, handleSelect }), [filtered, handleSelect]);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-slate-700">
        <input
          aria-label="Search chapters"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search chapters..."
          className="w-full rounded-md px-3 py-2 bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
        />
      </div>

      <div className="flex-1 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-4 text-sm text-slate-400">No chapters found.</div>
        ) : (
          <List
            height={Math.min( (typeof window !== "undefined" ? window.innerHeight : 700) - 200, 600 )}
            itemCount={filtered.length}
            itemSize={ROW_HEIGHT}
            width="100%"
            itemData={listData}
            overscanCount={6} // small pre-render buffer for smoothness
          >
            {Row}
          </List>
        )}
      </div>
    </div>
  );
}
