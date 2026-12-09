import { useState } from "react"
import { Input } from "@/components/ui/input"
import { ExactAnswerEditor } from "@/components/exam/ExactAnswerEditor"
import { MultipleChoiceEditor } from "@/components/exam/MultipleChoiceEditor"
import type { Question, QuestionChoice } from "@/utils/types/exam"
import { ChooseQuestionWeight } from "@/components/exam/ChooseQuestionWeight"
import { CodeQuestionEditor } from "@/components/exam/CodeQuestionEditor"
import { useTranslation } from 'react-i18next'

type CreateQuestionProps = { onAdd?: (question: Question) => Promise<boolean> }

export default function Question({ onAdd }: CreateQuestionProps) {
  return <CreateQuestion onAdd={onAdd} />
}

export function CreateQuestion({ onAdd }: CreateQuestionProps) {
  const { t } = useTranslation()
  const [questionTitle, setQuestionTitle] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [referenceFile, setReferenceFile] = useState<File | null>(null)
  const [descriptionFile, setDescriptionFile] = useState<File | null>(null)
  const [type, setType] = useState<Question["type"]>("multiple_choice")
  const [pos, setPos] = useState(1)
  const [answer, setAnswer] = useState("")
  const [answers, setAnswers] = useState<string[]>([])
  const [currentAnswer, setCurrentAnswer] = useState("")
  const [choices, setChoices] = useState<QuestionChoice[]>([])
  const [currentChoice, setCurrentChoice] = useState("")
  const [currentPoints, setCurrentPoints] = useState(1)
  const [fileError, setFileError] = useState("")
  const [codeEditorKey, setCodeEditorKey] = useState(0)

  function resetForm(resetType = true) {
    setQuestionTitle("")
    setPos((prevPos) => prevPos + 1)
    if (resetType) setType("multiple_choice")
    setAnswer("")
    setAnswers([])
    setCurrentAnswer("")
    setChoices([])
    setCurrentChoice("")
    setCurrentPoints(1)
    setFile(null)
    setReferenceFile(null)
    setDescriptionFile(null)
    setFileError("")
    setCodeEditorKey((previousKey) => previousKey + 1)
  }

  function handleTypeChange(nextType: Question["type"]) {
    setType(nextType)
    setAnswer("")
    setCurrentAnswer("")
    if (nextType === "written_answer") {
      setChoices([])
      setCurrentChoice("")
    } else {
      setAnswers([])
    }
  }

  async function submitQuestion(
    codeAnswer = answer,
    referenceCode = "",
    description = "",
  ): Promise<void> {
    if (!questionTitle.trim()) return
    if (type === "multiple_choice") {
      if (choices.length < 2 || !choices.some((choice) => choice.isCorrect))
        return
    } else if (type === "written_answer" && answers.length === 0) {
      return
    }
    const result = await onAdd?.({
      id: Date.now().toString(),
      pos,
      title: questionTitle.trim(),
      type,
      points: currentPoints,
      starterCode:
        type === "c_function" ? codeAnswer.trim() || undefined : undefined,
      referenceCode:
        type === "c_function" ? referenceCode.trim() || undefined : undefined,
      description:
        type === "c_function" ? description || undefined : undefined,
      answers:
        type === "written_answer" && answers.length > 0 ? answers : undefined,
      choices:
        type === "multiple_choice" && choices.length > 0 ? choices : undefined,
    })
    if (!result) return
    resetForm(type !== "c_function")
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()
    if (type !== "c_function") {
      await submitQuestion()
      return
    }

    if (!file || !referenceFile || !descriptionFile) return

    setFileError("")
    try {
      const [mainCode, referenceCode, description] = await Promise.all(
        [file, referenceFile, descriptionFile].map(
          (selectedFile) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader()
              reader.onload = () => {
                if (typeof reader.result !== "string") {
                  reject(new Error("Unable to read the selected file"))
                  return
                }
                resolve(reader.result)
              }
              reader.onerror = () => reject(reader.error)
              reader.readAsText(selectedFile)
            }),
        ),
      )
      await submitQuestion(mainCode, referenceCode, description)
    } catch (error) {
      setFileError(
        error instanceof Error
          ? error.message
          : t('unableToReadTheSelectedFiles', 'Unable to read the selected files'),
      )
    }
  }

  function addChoice() {
    const trimmedChoice = currentChoice.trim()
    if (!trimmedChoice) return
    setChoices((previousChoices) => [
      ...previousChoices,
      {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        text: trimmedChoice,
        isCorrect: false,
      },
    ])
    setCurrentChoice("")
  }

  function addAnswer() {
    const trimmedAnswer = currentAnswer.trim()
    if (!trimmedAnswer) return
    setAnswers((previousAnswers) => [...previousAnswers, trimmedAnswer])
    setCurrentAnswer("")
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <Input
        value={questionTitle}
        onChange={(event) => setQuestionTitle(event.target.value)}
        placeholder="Question"
      />
      <ChooseQuestionWeight
        currentPoints={currentPoints}
        setCurrentPoints={setCurrentPoints}
      />
      <select
        className="border rounded-md p-2"
        value={type}
        onChange={(event) =>
          handleTypeChange(event.target.value as Question["type"])
        }
      >
        <option value="multiple_choice">{t('multipleChoiceQuestion', 'Multiple choice question')}</option>
        <option value="written_answer">{t('writtenAnswer', 'Written answer')}</option>
        <option value="c_function">{t('cFunction', 'C function')}</option>
      </select>
      {(() => {
        switch (type) {
          case "multiple_choice":
            return (
              <MultipleChoiceEditor
                choices={choices}
                currentChoice={currentChoice}
                onCurrentChoiceChange={setCurrentChoice}
                onAddChoice={addChoice}
                onToggleChoice={(choiceId) =>
                  setChoices((previousChoices) =>
                    previousChoices.map((choice) =>
                      choice.id === choiceId
                        ? { ...choice, isCorrect: !choice.isCorrect }
                        : choice,
                    ),
                  )
                }
                onRemoveChoice={(choiceId) =>
                  setChoices((previousChoices) =>
                    previousChoices.filter((choice) => choice.id !== choiceId),
                  )
                }
              />
            )
          case "written_answer":
            return (
              <ExactAnswerEditor
                answers={answers}
                currentAnswer={currentAnswer}
                onCurrentAnswerChange={setCurrentAnswer}
                onAddAnswer={addAnswer}
                onRemoveAnswer={(index) =>
                  setAnswers((previousAnswers) =>
                    previousAnswers.filter(
                      (_, itemIndex) => itemIndex !== index,
                    ),
                  )
                }
              />
            )
          case "c_function":
            return (
              <CodeQuestionEditor
                key={codeEditorKey}
                mainFile={file}
                referenceFile={referenceFile}
                descriptionFile={descriptionFile}
                onMainFileChange={setFile}
                onReferenceFileChange={setReferenceFile}
                onDescriptionFileChange={setDescriptionFile}
              />
            )
        }
      })()}
      {fileError && (
        <p role="alert" className="text-sm text-destructive">
          {fileError}
        </p>
      )}
    </form>
  )
}