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
    <div className="flex flex-col gap-4 rounded-lg border p-4 md:flex-row md:items-end md:justify-between text-center">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Label htmlFor="limit">Files per page</Label>
          <Input
            id="limit"
            type="number"
            min={1}
            value={limit}
            onChange={(event) => onLimitChange(Number(event.target.value))}
            className="w-28"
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
              <p className="!mt-0 text-sm text-muted-foreground">
                Page <span className="text-foreground">{currentPage}</span> sur{" "}
                {lastPage}
              </p>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext onClick={onNextPage} disabled={!hasNextPage} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  )
}
