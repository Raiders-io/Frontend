import { useTranslation } from 'react-i18next'
import { SUPPORTED_FILE_EXTENSIONS } from "@/utils/utils/fileTypes"

type FileListDropOverlayProps = {
  visible: boolean
}

export default function FileListDropOverlay({
  visible,
}: FileListDropOverlayProps) {
  const { t } = useTranslation()
  if (!visible) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="max-w-md rounded-2xl border border-dashed border-primary bg-background p-8 text-center shadow-xl">
        <p className="text-lg font-semibold">{t('dropYourFilesHere', 'Drop your files here')}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {t('files-supported-upload-message', 'Multiple file types are supported, upload will start automatically.')}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          {t('formats', 'Formats:')} {SUPPORTED_FILE_EXTENSIONS.join(", ")}.
        </p>
      </div>
    </div>
  )
}
