import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import ExamPaperView from "@/components/exam/ExamPaper"
import { examApi } from "@/utils/lib/exam_api/requests"
import type { ExamPaper as ExamPaperData } from "@/utils/lib/exam_api/types"
import { DisplayResult } from "@/components/exam/DisplayResult"
import { useTranslation } from 'react-i18next'

export default function ExamPaper() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const [paper, setPaper] = useState<ExamPaperData | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [message, setMessage] = useState("")
  const [goodAnswersId, setGoodAnswersId] = useState<string[] | null>(null)

  useEffect(() => {
    if (!id) return

    examApi
      .getPaper(id)
      .then(({ data }) => {
        setPaper(data)
        setAnswers(
          Object.fromEntries(
            data.answers.map((answer) => [answer.id, answer.answer ?? ""]),
          ),
        )
      })
      .catch(() => setMessage("Unable to load this exam paper."))
  }, [id])

  if (!id) {
    return <p role="alert">{t('noExamPaperIdProvided', 'No exam paper ID provided.')}</p>
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!paper) return

    try {
      const submittedAnswers = paper.answers.map((answer) => ({
        id: answer.id,
        answer: answers[answer.id] ?? "",
      }))
      const { data } = await examApi.updatePaper(paper.id, submittedAnswers)
      setPaper((currentPaper) =>
        currentPaper
          ? {
              ...currentPaper,
              status: "submitted",
              answers: currentPaper.answers.map((answer) => ({
                ...answer,
                answer:
                  submittedAnswers.find(
                    (submittedAnswer) => submittedAnswer.id === answer.id,
                  )?.answer ?? answer.answer,
              })),
            }
          : currentPaper,
      )
      setGoodAnswersId(data.goodAnswersId)
      setMessage(`Your score is ${data.score.toFixed(0)}%.`)
    } catch {
      setMessage("Failed to submit answers.")
    }
  }

  return (
    <div className="min-h-screen w-full bg-background p-6 md:p-10">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        {!paper && !message && (
          <div className="rounded-xl border bg-card p-8 text-sm text-muted-foreground">
            {t('loadingExamPaper', 'Loading exam paper...')}
          </div>
        )}

        {paper && (
          <ExamPaperView
            paper={paper}
            answers={answers}
            onAnswerChange={(answerId, answer) =>
              setAnswers((current) => ({ ...current, [answerId]: answer }))
            }
            onSubmit={handleSubmit}
          />
        )}

        {paper && goodAnswersId && (
          <div className="rounded-xl border bg-card p-6">
            <h2 className="mb-4 text-lg font-semibold">{t('results', 'Results')}</h2>
            <DisplayResult examPaper={paper} goodAnswersIds={goodAnswersId} />
          </div>
        )}

        {message && (
          <p role="status" className="rounded-lg border bg-card px-4 py-3 text-sm text-muted-foreground">
            {message}
          </p>
        )}
      </main>
    </div>
  )
}