import {
  AudioLines,
  FileArchiveIcon,
  FileImageIcon,
  FileJsonIcon,
  FileText,
  MonitorPlay,
  ScrollText,
  Type,
} from "lucide-react"
import i18next from 'i18next'

export const formatFileSize = (bytes?: number) => {
  if (!bytes || bytes <= 0) {
    return "0 B"
  }

  const units = ["B", "KB", "MB", "GB", "TB"]
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  )
  const size = bytes / 1024 ** index

  return i18next.t('valVal2', '{{val}} {{val2}}', { val: size.toFixed(size >= 10 || index === 0 ? 0 : 1), val2: units[index] })
}

export const formatDate = (dateString?: string) => {
  if (!dateString) {
    return "-"
  }

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) {
    return dateString
  }

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export const getFileIcon = (
  mimeType?: string,
  fileName?: string,
  className = "h-4 w-4",
) => {
  const label = i18next.t('valVal2', '{{val}} {{val2}}', { val: mimeType ?? "", val2: fileName?.match(/\.[^.]+$/)?.[0] ?? "" }).toLowerCase() ?? ""

  if (label.includes("image"))
    return <FileImageIcon className={className} />
  if (label.includes("video"))
    return <MonitorPlay className={className} />
  if (label.includes("audio"))
    return <AudioLines className={className} />
  if (label.includes("pdf"))
    return <ScrollText className={className} />
  if (label.includes("zip") || label.includes("rar") || label.includes("tar"))
    return <FileArchiveIcon className={className} />
  if (label.includes("json"))
    return <FileJsonIcon className={className} />
  if (label.includes("text") || label.includes("plain") || label.includes("markdown"))
    return <FileText className={className} />
  return <Type className={className} />
}
