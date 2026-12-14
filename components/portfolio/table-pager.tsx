import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type Props = { first: number; shown: number; total: number; page: number; pages: number; onPage: (page: number) => void; loading?: boolean }

// Shared footer for desk tables: range on the left, page controls on the right.
export function TablePager({ first, shown, total, page, pages, onPage, loading = false }: Props) {
  return <nav aria-label="Pagination" className="admin-table-footer tabular-nums" aria-busy={loading}>
    {loading ? <Skeleton className="h-4 w-24" /> : <p role="status">{total ? `${first + 1} to ${first + shown} of ${total}` : "0 results"}</p>}
    <div className="flex items-center gap-2"><span className="grid text-right"><span aria-hidden="true" className="invisible col-start-1 row-start-1">Page {pages} of {pages}</span><span className="col-start-1 row-start-1">Page {page + 1} of {pages}</span></span><Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={loading || page === 0} onClick={() => onPage(page - 1)}><ChevronLeft /></Button><Button variant="outline" size="icon-sm" aria-label="Next page" disabled={loading || page >= pages - 1} onClick={() => onPage(page + 1)}><ChevronRight /></Button></div>
  </nav>
}
