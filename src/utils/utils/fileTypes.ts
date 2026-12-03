// Single source of truth for the file types accepted by the file list
// (uploads, drop overlay, previews).

export const SUPPORTED_FILE_EXTENSIONS = [
  "txt",
  "pdf",
  "md",
  "tex",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "bmp",
  "svg",
  "webp",
] as const

export type SupportedFileExtension = (typeof SUPPORTED_FILE_EXTENSIONS)[number]

const MIME_BY_EXTENSION: Record<SupportedFileExtension, string> = {
  txt: "text/plain",
  pdf: "application/pdf",
  md: "text/markdown",
  tex: "application/x-tex",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  bmp: "image/bmp",
  svg: "image/svg+xml",
  webp: "image/webp",
}

export const getMimeTypeFromExtension = (
  extension: string,
): string | undefined =>
  MIME_BY_EXTENSION[extension as SupportedFileExtension]

export const getFileExtension = (filename: string): string =>
  filename.split(".").pop()?.toLowerCase() ?? ""

export const isSupportedFile = (filename: string): boolean =>
  (SUPPORTED_FILE_EXTENSIONS as readonly string[]).includes(
    getFileExtension(filename),
  )

// Extensions grouped by MIME type, for the `accept` attribute of file inputs
// and dropzones.
export const SUPPORTED_FILE_ACCEPT: Record<string, string[]> = (() => {
  const accept: Record<string, string[]> = {}
  for (const extension of SUPPORTED_FILE_EXTENSIONS) {
    const mimeType = MIME_BY_EXTENSION[extension]
    ;(accept[mimeType] ??= []).push(`.${extension}`)
  }
  return accept
})()
