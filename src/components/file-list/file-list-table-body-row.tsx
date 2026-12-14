import type { FileObject } from "@/utils/types/object"
import { useId } from "react"
import type { FileListTableColumn } from "@/components/file-list/file-list-table-head-row"
import { TableCell, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { CustomCheckbox } from "@/components/CustomCheckbox"
import { DownloadIcon, EyeIcon, Globe, GlobeOff, TrashIcon } from "lucide-react"
import { DeleteButton } from "@/components/DeleteButton"
import { Badge } from "@/components/ui/badge"

type FileListTableBodyRowProps = {
  file: FileObject
  columns: FileListTableColumn[]
  icon: React.ReactNode | string
  formatFileSize: (bytes?: number) => string
  formatDate: (dateString?: string) => string
  compact: boolean
  onSelect: (fileName: string) => void
  onView: (fileName: string) => void
  onDownload: (fileName: string) => void
  onDelete: (fileName: string) => void
  onChangeVisibility: (
    fileName: string,
    visibility?: FileObject["visibility"],
  ) => void
  isSelected: boolean
  isAttached?: boolean
  onRowClick?: (file: FileObject) => void
  actionSettings?: {
    showViewButton?: boolean
    showDownloadButton?: boolean
    showVisibilityButton?: boolean
    showDeleteButton?: boolean
  }
}

export default function FileListTableBodyRow({
  file,
  columns,
  icon,
  formatFileSize,
  formatDate,
  compact,
  onSelect,
  onView,
  onDownload,
  onDelete,
  onChangeVisibility,
  isSelected,
  isAttached = false,
  onRowClick,
  actionSettings = {},
}: FileListTableBodyRowProps) {
  const {
    showViewButton = true,
    showDownloadButton = true,
    showVisibilityButton = true,
    showDeleteButton = true,
  } = actionSettings
  const selectCheckboxId = useId()

  return (
    <TableRow
      key={file.name}
      className="border-b last:border-0 hover:bg-muted/30"
      onClick={() => onRowClick?.(file)}
      style={{ cursor: onRowClick ? "pointer" : "default" }}
    >
      {columns.includes("Select") && (
        <TableCell className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
          <CustomCheckbox
            id={selectCheckboxId}
            checked={isSelected}
            onCheckedChange={() => onSelect(file.name)}
            aria-label={`Select ${file.name}`}
          />
        </TableCell>
      )}
      {columns.includes("Icon") && (
        <TableCell className={`px-4 py-3 ${compact ? "text-sm" : "text-lg"}`}>
          {icon}
        </TableCell>
      )}
      {columns.includes("Name") && (
        <TableCell className="px-4 py-3 font-medium">
          <div className="flex items-center gap-2">
            <span className="truncate">{file.name}</span>
            {isAttached && <Badge variant="secondary">Attached</Badge>}
          </div>
        </TableCell>
      )}
      {columns.includes("Size") && (
        <TableCell className="px-4 py-3">
          {formatFileSize(file.sizeBytes)}
        </TableCell>
      )}
      {columns.includes("Type") && (
        <TableCell className="px-4 py-3 text-muted-foreground">
          {file.mimeType ?? "-"}
        </TableCell>
      )}
      {columns.includes("Visibility") && (
        <TableCell className="px-4 py-3 capitalize">
          {file.visibility ?? "-"}
        </TableCell>
      )}
      {columns.includes("Created at") && (
        <TableCell className="px-4 py-3 text-muted-foreground">
          {formatDate(file.createdAt)}
        </TableCell>
      )}
      {columns.includes("Actions") && (
        <TableCell className="px-4 py-3 w-auto">
          <div className="flex gap-2">
            {showViewButton && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  onView(file.name)
                }}
                title={`View ${file.name}`}
                aria-label={`View ${file.name}`}
              >
                <EyeIcon className="h-4 w-4" />
              </Button>
            )}
            {showDownloadButton && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  onDownload(file.name)
                }}
                title={`Download ${file.name}`}
                aria-label={`Download ${file.name}`}
              >
                <DownloadIcon className="h-4 w-4" />
              </Button>
            )}
            {showVisibilityButton && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  onChangeVisibility(
                    file.name,
                    file.visibility === "public" ? "private" : "public",
                  )
                }}
                title={`Change visibility of ${file.name}`}
                aria-label={`Change visibility of ${file.name}`}
              >
                {file.visibility === "public" ? <GlobeOff /> : <Globe />}
              </Button>
            )}
            {showDeleteButton && (
              <DeleteButton
                action={() => onDelete(file.name)}
                title={`Delete ${file.name}`}
                description="This action cannot be undone."
              >
                <Button
                  variant="destructive"
                  size="sm"
                  title={`Delete ${file.name}`}
                  aria-label={`Delete ${file.name}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <TrashIcon className="h-4 w-4" />
                </Button>
              </DeleteButton>
            )}
          </div>
        </TableCell>
      )}
    </TableRow>
  )
}
