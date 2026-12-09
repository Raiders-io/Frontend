import { Badge } from "@/components/ui/badge"
import type { Question } from "@/utils/types/exam"
import { useTranslation } from 'react-i18next'

type DisplayQuestionProps = {
  question: Question
}

export function DisplayQuestion({ question }: DisplayQuestionProps) {
  const { t } = useTranslation()
  const TYPE_LABELS: Record<Question["type"], string> = {
    multiple_choice: t("multipleChoice", "Multiple choice"),
    written_answer: t("writtenAnswer", "Written answer"),
    c_function: t("cFunction", "C function"),
  }
  return (
    <div className="space-y-3 rounded-md bg-muted/40 p-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">{TYPE_LABELS[question.type]}</Badge>
      </div>

      {question.type === "multiple_choice" && (
        <div className="space-y-1">
          <p className="font-medium text-foreground">{t('choices', 'Choices')}</p>
          <ul className="space-y-1 text-muted-foreground">
            {question.choices?.map((choice) => (
              <li key={choice.id} className="flex items-center gap-2">
                <span
                  className={`size-2 rounded-full ${choice.isCorrect ? "bg-green-500" : "bg-muted-foreground/40"}`}
                />
                <span>{choice.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {question.type === "written_answer" && (
        <div className="space-y-1">
          <p className="font-medium text-foreground">{t('acceptedAnswers', 'Accepted answers')}</p>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            {question.answers?.map((answer, index) => (
              <li key={index}>{answer}</li>
            ))}
          </ul>
        </div>
      )}

      {question.type === "c_function" && question.description && (
        <div className="space-y-1">
          <p className="font-medium text-foreground">{t('subjectExamples', 'Subject / examples')}</p>
          <pre className="max-h-32 overflow-auto whitespace-pre-wrap rounded-md bg-background p-2 text-xs text-muted-foreground">
            {question.description}
          </pre>
        </div>
      )}
    </div>
  )
}
