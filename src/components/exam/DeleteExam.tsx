
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { useTranslation } from 'react-i18next'

interface DeleteExamProps {
  examId: string
  onDelete: (examId: string) => Promise<void>
}

export default function DeleteExam({
  examId,
  onDelete,
}: DeleteExamProps) {
  const { t } = useTranslation()
  return (
    <AlertDialog>
<AlertDialogTrigger asChild>
  <Button
    type="button"
    variant="destructive"
    size="icon-sm"
    aria-label={t('deleteExam', 'Delete exam')}
    title={t('deleteExam', 'Delete exam')}
  >
    <Trash2 className="h-4 w-4" />
  </Button>
</AlertDialogTrigger>

      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
            <Trash2 />
          </AlertDialogMedia>

          <AlertDialogTitle>
            {t('deleteExam2', 'Delete exam?')}
          </AlertDialogTitle>

          <AlertDialogDescription>
            {t('areYouSureYouWantToDeleteThisExamThisActionCannotBeUndone', 'Are you sure you want to delete this exam?\n            This action cannot be undone.')}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel variant="outline">
            {t('cancel', 'Cancel')}
          </AlertDialogCancel>

          <AlertDialogAction
            variant="destructive"
            onClick={() => onDelete(examId)}
          >
            {t('deleteExam', 'Delete exam')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
