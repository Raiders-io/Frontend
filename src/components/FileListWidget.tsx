import { useTranslation } from 'react-i18next'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { objectService } from "@/services/object_service"
import FileListDropOverlay from "@/components/file-list/file-list-drop-overlay"
import FileListUploadFeedback from "@/components/file-list/file-list-upload-feedback"
import FileListPagination from "@/components/file-list/file-list-pagination"
import FileListTableHeadRow, {
  type FileListTableColumn,
} from "@/components/file-list/file-list-table-head-row"
import FileListTableBodyRow from "@/components/file-list/file-list-table-body-row"
import { useActionSettingsStore } from "@/utils/stores/action_settings_store"
import { ActionSettings } from "@/components/file-list/file-list-action-checkbox"
import {
  type FileListWidgetProps,
  type FileObject,
  type ObjectError,
} from "@/utils/types/object"
import { type PaginationMeta } from "@/utils/types/common"
import { FileConflictDialog } from "@/components/FileConflictDialog"
import {
  getConflictingFiles,
  hasFileConflicts,
  isFileConflictError,
} from "@/utils/helpers/fileConflicts"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { TrashIcon } from "lucide-react"
import { DeleteButton } from "@/components/DeleteButton"
import { formatFileSize, formatDate, getFileIcon } from "@/utils/utils/object"
import {
  SUPPORTED_FILE_EXTENSIONS,
  isSupportedFile,
} from "@/utils/utils/fileTypes"
import { type ObjectSuccess } from "@/utils/types/object"
import { toast } from "sonner"
import { withTimeout } from "@/utils/utils/timeout"
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue"

export default function FileListWidget({
  mode = "full",
  showPagination = true,
  showUpload = true,
  showActionSettings = true,
  initialLimit = 10,
  maxHeight,
  onFileSelect,
  showRowActions = true,
  attachedFileNames,
}: FileListWidgetProps & { showActionSettings?: boolean }) {
  const { t } = useTranslation()
  const [files, setFiles] = useState<FileObject[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(initialLimit)
  const debouncedPage = useDebouncedValue(page, 200)
  const debouncedLimit = useDebouncedValue(limit, 200)
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set())
  const [conflictDialog, setConflictDialog] = useState<{
    conflicts: ObjectError[]
    originalFiles: File[]
  } | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [refreshTrigger, setRefreshTrigger] = useState(false)

  const actionSettings = useActionSettingsStore()

  const refreshFiles = async () => {
    setLoading(true)
    setError(null)

    const toastId = toast.info(t('loadingFiles', 'Loading files...'))
    withTimeout(objectService.index(page, limit), 10000)
      .then((res) => {
        setFiles(res.objects.data)
        setMeta(res.objects.meta)
        setSelectedFiles((prev) => {
          const newSet = new Set(prev)
          const currentFileNames = new Set(res.objects.data.map((f) => f.name))
          for (const fileName of prev) {
            if (!currentFileNames.has(fileName)) {
              newSet.delete(fileName)
            }
          }
          return newSet
        })
      })
      .then(() => toast.success(t('filesLoadedSuccessfully', 'Files loaded successfully.'), { id: toastId }))
      .catch((e) => {
        console.error("File list error:", e)
        setError(t('impossibleToLoadTheFileList', 'Impossible to load the file list.'))
        toast.error(t('impossibleToLoadTheFileList', 'Impossible to load the file list.'), { id: toastId })
        setFiles([])
        setMeta(null)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshFiles()
  }, [debouncedPage, debouncedLimit, refreshTrigger])

  useEffect(() => {
    const resetDragging = () => {
      setIsDragging(false)
    }

    window.addEventListener("dragend", resetDragging)
    window.addEventListener("drop", resetDragging)
    window.addEventListener("blur", resetDragging)

    return () => {
      window.removeEventListener("dragend", resetDragging)
      window.removeEventListener("drop", resetDragging)
      window.removeEventListener("blur", resetDragging)
    }
  }, [])

  const currentPage = meta?.currentPage ?? page
  const lastPage = meta?.lastPage ?? Math.max(page, 1)
  const totalFiles = meta?.total ?? files.length

  const totalSize = useMemo(() => {
    if (!Array.isArray(files)) {
      return 0
    }

    return files.reduce((sum, file) => sum + Number(file.sizeBytes ?? 0), 0)
  }, [files])

  const hasPreviousPage = currentPage > 1
  const hasNextPage = currentPage < lastPage

  const goPreviousPage = () => {
    if (hasPreviousPage) {
      setPage(currentPage - 1)
    }
  }

  const goNextPage = () => {
    if (hasNextPage) {
      setPage(currentPage + 1)
    }
  }

  const uploadFiles = async (
    selectedFiles: FileList | File[] | null | undefined,
  ) => {
    const filesToUpload = selectedFiles ? Array.from(selectedFiles) : []

    if (filesToUpload.length === 0) {
      setUploadError(t('addAtLeastOneFile', 'Add at least one file.'))
      return
    }

    const unsupportedFiles = filesToUpload.filter(
      (file) => !isSupportedFile(file.name),
    )
    if (unsupportedFiles.length > 0) {
      setUploadError(
        t('unsupportedFileTypesValSupportedFormatsVal2', 'Unsupported file type(s): {{val}}. Supported formats: {{val2}}.', { val: unsupportedFiles
          .map((file) => file.name)
          .join(", "), val2: SUPPORTED_FILE_EXTENSIONS.join(
          ", ",
        ) }),
      )
      return
    }

    setUploading(true)
    setUploadError(null)
    setUploadSuccess(null)

    try {
      const formData = new FormData()
      for (const file of filesToUpload) {
        formData.append("files[]", file)
      }

      const filesStatus = await objectService.store(formData)

      // Check if there are any file conflicts
      if (hasFileConflicts(filesStatus)) {
        const conflicts = getConflictingFiles(filesStatus, filesToUpload)
        if (conflicts.length > 0) {
          setConflictDialog({
            conflicts,
            originalFiles: filesToUpload,
          })
          // Don't show success message yet, wait for conflict resolution
          return
        }
      }

      // If no conflicts or user handled them, show success
      const successfulUploads = filesStatus.objects.filter(
        (item): item is ObjectSuccess => !("error" in item),
      ).length
      if (successfulUploads > 0) {
        setUploadSuccess(t('filesUploadedSuccessfully', { count: successfulUploads, defaultValue_one: '{{count}} file uploaded successfully.', defaultValue_other: '{{count}} files uploaded successfully.' }))
      }
      await refreshFiles()
    } catch (requestError) {
      console.error("Upload error:", requestError)

      // Handle HTTP error responses (e.g., 409 Conflict with plain text body)
      // Check if the error is a file conflict error
      if (requestError instanceof Error || typeof requestError === "string") {
        const errorMessage =
          typeof requestError === "string" ? requestError : requestError.message

        if (isFileConflictError(errorMessage)) {
          // Create conflict entries for all files
          const conflicts = filesToUpload.map((f) => ({
            key: f.name,
            error: errorMessage,
          }))

          setConflictDialog({
            conflicts,
            originalFiles: filesToUpload,
          })
          return
        }
      }

      setUploadError(t('uploadFailed', 'The upload failed.'))
    } finally {
      setUploading(false)
    }
  }

  const openFilePicker = () => {
    fileInputRef.current?.click()
  }

  const handleInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    await uploadFiles(event.target.files)
    event.target.value = ""
  }

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(true)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()

    if (event.currentTarget === event.target) {
      setIsDragging(false)
    }
  }

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(false)

    await uploadFiles(event.dataTransfer.files)
  }

  const handleDragEnd = () => {
    setIsDragging(false)
  }

  const containerClassName =
    mode === "compact" ? "w-full p-4" : "mx-auto w-full max-w-6xl p-6"

  const attachedSet = useMemo(
    () => new Set(attachedFileNames ?? []),
    [attachedFileNames],
  )

  const hasAnyActionButton =
    showRowActions &&
    (actionSettings.showDownloadButton ||
      actionSettings.showVisibilityButton ||
      actionSettings.showDeleteButton)

  const baseColumns: FileListTableColumn[] = ["Select", "Icon", "Name", "Size"]
  const fullColumns: FileListTableColumn[] = [...baseColumns, "Type", "Visibility", t('createdAt', 'Created at')]
  const columnsWithActions: FileListTableColumn[] = [...fullColumns, "Actions"]

  const visibleColumns: FileListTableColumn[] =
    mode === "compact"
      ? hasAnyActionButton
        ? [...baseColumns, "Actions"]
        : baseColumns
      : hasAnyActionButton
        ? columnsWithActions
        : fullColumns

  const toggleFileSelection = (fileName: string) => {
    setSelectedFiles((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(fileName)) {
        newSet.delete(fileName)
      } else {
        newSet.add(fileName)
      }
      return newSet
    })
  }

  const handleDownload = async (fileName: string) => {
    try {
      const blob = await objectService.download(fileName)
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", fileName)
      document.body.appendChild(link)
      link.click()
      link.parentNode?.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Download error:", error)
    }
  }

  const handleDelete = async (fileName: string) => {
    try {
      await objectService.destroy(fileName)
      setSelectedFiles((prev) => {
        const newSet = new Set(prev)
        newSet.delete(fileName)
        return newSet
      })
      if (files.length === 1 && page > 1) {
        setPage(page - 1)
      }
      setRefreshTrigger((prev) => !prev)
    } catch (error) {
      console.error("Delete error:", error)
    }
  }

  const handleBulkDelete = async () => {
    try {
      const filesToDeleteCount = selectedFiles.size
      await objectService.destroyMany(Array.from(selectedFiles))
      setSelectedFiles(new Set())
      if (filesToDeleteCount === files.length && page > 1) {
        setPage(page - 1)
      }
      setRefreshTrigger((prev) => !prev)
    } catch (error) {
      console.error("Bulk delete error:", error)
    }
  }

  const changeVisibility = async (
    fileName: string,
    visibility?: FileObject["visibility"],
  ) => {
    if (!visibility)
      visibility = files.find((file) => file.name === fileName)?.visibility
    if (!visibility) {
      console.error("Visibility not found for file:", fileName)
      return
    }
    try {
      const formData = new FormData()
      formData.append("visibility", visibility)
      await objectService.updatePartially(fileName, formData)
      setRefreshTrigger((prev) => !prev)
    } catch (error) {
      console.error("Change visibility error:", error)
    }
  }

  return (
    <div
      className={containerClassName}
      onDragEnter={showUpload ? handleDragEnter : undefined}
      onDragOver={showUpload ? handleDragOver : undefined}
      onDragLeave={showUpload ? handleDragLeave : undefined}
      onDrop={showUpload ? handleDrop : undefined}
      onDragEnd={showUpload ? handleDragEnd : undefined}
      style={maxHeight ? { maxHeight, overflow: "auto" } : undefined}
    >
      {showUpload && (
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={SUPPORTED_FILE_EXTENSIONS.map(
            (extension) => `.${extension}`,
          ).join(",")}
          className="hidden"
          onChange={handleInputChange}
        />
      )}

      <FileListDropOverlay visible={isDragging && showUpload} />

      <Card>
        {mode === "full" && (
          <CardHeader className="space-y-2">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>{t('fileExplorer', 'File Explorer')}</CardTitle>
                <CardDescription>
                  {t('manage-file-list', 'Browse and manage your files. You can upload files by clicking\n                  the button or dragging and dropping them into this area.')}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
              {showUpload && (
                <Button
                  type="button"
                  onClick={openFilePicker}
                  disabled={uploading}
                  aria-label={t('uploadFiles', 'Upload Files')}
                >
                  {uploading ? t('uploadInProgress') : t('uploadFiles')}
                </Button>
              )}
              {showActionSettings && <ActionSettings />}
            </div>
            </div>
          </CardHeader>
        )}

        {mode === "compact" && showUpload && (
          <CardHeader className="py-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{t('files', 'Files')}</CardTitle>
              <Button
                type="button"
                size="sm"
                onClick={openFilePicker}
                disabled={uploading}
                aria-label={t('uploadFiles', 'Upload Files')}
              >
                {uploading ? t('uploadingEllipsis', 'Upload...') : t('upload', 'Upload')}
              </Button>
            </div>
          </CardHeader>
        )}

        <CardContent className="space-y-4">
          <FileListUploadFeedback
            uploadError={uploadError}
            uploadSuccess={uploadSuccess}
          />
          {conflictDialog && (
            <FileConflictDialog
              conflicts={conflictDialog.conflicts}
              originalFiles={conflictDialog.originalFiles}
              onComplete={async () => {
                setConflictDialog(null)
                setUploadSuccess(
                  t('lengthFilesReplacedSuccessfully', '{{length}} file(s) replaced successfully.', { length: conflictDialog.originalFiles.length }),
                )
                await refreshFiles()
              }}
              onCancel={() => {
                setConflictDialog(null)
                setUploadSuccess(
                  t('val_file_uploaded_successfully', '{{val}} file(s) uploaded successfully. {{length}} file(s) skipped.', { val: conflictDialog.originalFiles.length - conflictDialog.conflicts.length, length: conflictDialog.conflicts.length }),
                )
              }}
            />
          )}

          {showPagination && (
            <FileListPagination
              currentPage={currentPage}
              lastPage={lastPage}
              limit={limit}
              hasPreviousPage={hasPreviousPage}
              hasNextPage={hasNextPage}
              onPreviousPage={goPreviousPage}
              onNextPage={goNextPage}
              onLimitChange={(nextLimit) => {
                if (!Number.isNaN(nextLimit) && nextLimit > 0) {
                  setPage(1)
                  setLimit(nextLimit)
                }
              }}
            />
          )}

          {loading ? (
            <p className="py-8 text-sm text-muted-foreground">
              {t('loadingFiles', 'Loading files...')}
            </p>
          ) : error ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              {error}
            </div>
          ) : files.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              {t('noFilesFound', 'No files found.')}
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border">
              <Table
                className={`w-full ${mode === "compact" ? "text-xs" : "text-sm"}`}
              >
                <TableHeader>
                  <FileListTableHeadRow columns={visibleColumns} />
                </TableHeader>
                <TableBody>
                  {files.map((file) => (
                    <FileListTableBodyRow
                      file={file}
                      columns={visibleColumns}
                      icon={getFileIcon(file.mimeType, file.name)}
                      formatFileSize={formatFileSize}
                      formatDate={formatDate}
                      compact={mode === "compact"}
                      onSelect={toggleFileSelection}
                      onDownload={handleDownload}
                      onDelete={handleDelete}
                      onChangeVisibility={changeVisibility}
                      isSelected={selectedFiles.has(file.name)}
                      isAttached={attachedSet.has(file.name)}
                      onRowClick={onFileSelect}
                      actionSettings={{
                        showDownloadButton:
                          showRowActions && actionSettings.showDownloadButton,
                        showVisibilityButton:
                          showRowActions && actionSettings.showVisibilityButton,
                        showDeleteButton:
                          showRowActions && actionSettings.showDeleteButton,
                      }}
                    />
                  ))}
                </TableBody>
                {mode === "full" && (
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={5} className="text-left">
                        <div className="flex items-center gap-2">
							{selectedFiles.size > 0 &&
                            actionSettings.showDeleteButton && (
                              <DeleteButton
                                action={handleBulkDelete}
                                title={t('deleteSelectedFiles', 'Delete Selected Files')}
                                description={t(
                                  'selected-files-deletion-message',
                                  'The following files will be deleted:\n\n{{val}}.\n\nThis action cannot be undone.',
                                  {
                                    val: Array.from(selectedFiles)
                                      .map((element) => `- ${element}`)
                                      .join('\n'),
                                  },
                                )}
                              >
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  aria-label={t('deleteSelectedFiles', 'Delete Selected Files')}
                                >
                                  <TrashIcon />
                                  {t('deleteSelected', 'Delete Selected')}
                                </Button>
                              </DeleteButton>
                            )}
                        </div>
                      </TableCell>
                      <TableCell
                        colSpan={visibleColumns.includes('Actions') ? 2 : 1}
                        className="text-right"
                      >
                        {t('totalTotalfilesFiles', 'Total: {{totalFiles}} file(s)', { totalFiles })}
                      </TableCell>
                      <TableCell colSpan={3} className="text-right">
                        {t('totalSpaceUsed', 'Total space used:')} {formatFileSize(totalSize)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                )}
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
