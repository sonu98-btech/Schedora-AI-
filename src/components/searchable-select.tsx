"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Option = { id: string; name: string };

export function SearchableSelect({ name, label, placeholder, options, selectedId = "", disabled = false, required = false, onChange }: { name: string; label: string; placeholder: string; options: Option[]; selectedId?: string; disabled?: boolean; required?: boolean; onChange?: (id: string) => void }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [currentId, setCurrentId] = useState(selectedId);
  const selected = options.find(option => option.id === currentId);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const visible = useMemo(() => options.filter(option => option.name.toLowerCase().includes(query.trim().toLowerCase())), [options, query]);

  useEffect(() => setCurrentId(selectedId), [selectedId]);

  useEffect(() => {
    function close(event: MouseEvent) {
      if (!wrapper.current?.contains(event.target as Node)) { setOpen(false); setQuery(""); }
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return <div className="searchable-select" ref={wrapper}>
    <label htmlFor={`${name}-search`}>{label}</label>
    <input id={`${name}-search`} type="search" value={open ? query : selected?.name || ""} placeholder={placeholder} disabled={disabled} required={required} onFocus={() => { setOpen(true); setQuery(""); }} onChange={event => { setQuery(event.target.value); setOpen(true); }} autoComplete="off" />
    <input type="hidden" name={name} value={currentId} />
    {open && !disabled && <div className="searchable-select-menu" role="listbox">
      {visible.length ? visible.map(option => <button type="button" role="option" aria-selected={option.id === selected?.id} key={option.id} onClick={() => { setCurrentId(option.id); onChange?.(option.id); setOpen(false); setQuery(""); }}>{option.name}</button>) : <span className="searchable-select-empty">No matches found.</span>}
    </div>}
  </div>;
}
