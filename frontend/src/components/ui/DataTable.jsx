import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './Button'

export function DataTable({ caption, columns, rows }) {
  return <>{columns.length >= 4 && <p className="table-scroll-hint">Scroll horizontally to see all columns.</p>}
    <div className="table-scroll" role="region" aria-label={caption} tabIndex={0}><table className="data-table">
    <caption className="sr-only">{caption}</caption><thead><tr>{columns.map(column => <th key={column.key} scope="col">{column.label}</th>)}</tr></thead>
    <tbody>{rows.length ? rows.map(row => <tr key={row.id}>{columns.map(column =>
      <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>)}</tr>) :
      <tr><td colSpan={columns.length}>No matching records.</td></tr>}</tbody>
  </table></div></>
}
export function Pagination({ page, totalPages, onChange }) {
  return <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3">
    <span className="text-xs text-secondary" aria-live="polite">Page {page} of {Math.max(1, totalPages)}</span>
    <div className="flex gap-2"><Button variant="outline" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft size={15} />Previous</Button>
      <Button variant="outline" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next<ChevronRight size={15} /></Button></div>
  </nav>
}
