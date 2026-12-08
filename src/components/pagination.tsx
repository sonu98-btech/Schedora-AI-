"use client";

import { Children, useState, type ReactNode } from "react";

export function usePagination<T>(items: T[], pageSize = 10) {
  const [requestedPage, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(requestedPage, pages);
  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, items.length);
  return { items: items.slice(start, end), page, pages, start, end, total: items.length, setPage };
}

export function Pagination({ page, pages, start, end, total, setPage, label }: ReturnType<typeof usePagination> & { label: string }) {
  if (pages <= 1) return null;
  return <nav className="pagination" aria-label={`${label} pagination`}>
    <span aria-live="polite">Showing {start + 1}–{end} of {total} · Page {page} of {pages}</span>
    <div className="admin-header-actions">
      <button type="button" className="button small secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <button type="button" className="button small secondary" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
    </div>
  </nav>;
}

export function PaginatedContent({ children, label, className, pageSize, header }: { children: ReactNode; label: string; className?: string; pageSize?: number; header?: ReactNode }) {
  const pagination = usePagination(Children.toArray(children), pageSize);
  return <>
    {header ? <div className={className}><table className="report-table">{header}<tbody>{pagination.items}</tbody></table></div> : <div className={className}>{pagination.items}</div>}
    <Pagination {...pagination} label={label} />
  </>;
}
