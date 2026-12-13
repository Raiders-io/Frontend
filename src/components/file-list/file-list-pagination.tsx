import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination"

type FileListPaginationProps = {
  currentPage: number
  lastPage: number
  limit: number
  hasPreviousPage: boolean
  hasNextPage: boolean
  onPreviousPage: () => void
  onNextPage: () => void
  onLimitChange: (value: number) => void
}

export default function FileListPagination({
  currentPage,
  lastPage,
  limit,
  hasPreviousPage,
  hasNextPage,
  onPreviousPage,
  onNextPage,
  onLimitChange,
}: FileListPaginationProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border p-4 text-center md:flex-row md:items-end md:justify-between md:text-start">
      <div className="flex items-center gap-2">
        <Label htmlFor="limit" className="hidden sm:inline w-25">
          Files per page
        </Label>
        <Input
          id="limit"
          type="number"
          min={1}
          value={limit}
          onChange={(event) => onLimitChange(Number(event.target.value))}
          className="w-24"
        />
      </div>

      <Pagination>
        <PaginationContent className="justify-center">
          <PaginationItem>
            <PaginationPrevious
              onClick={onPreviousPage}
              disabled={!hasPreviousPage}
            />
          </PaginationItem>
          <PaginationItem>
            <span className="!mt-0 text-sm text-muted-foreground">
              <span className="hidden sm:inline">Page </span>
              <span className="text-foreground">{currentPage}</span> sur{" "}
              {lastPage}
            </span>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext onClick={onNextPage} disabled={!hasNextPage} />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
