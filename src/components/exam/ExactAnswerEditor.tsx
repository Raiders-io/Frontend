import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type ExactAnswerEditorProps = {
  answers: string[]
  currentAnswer: string
  onCurrentAnswerChange: (value: string) => void
  onAddAnswer: () => void
  onRemoveAnswer: (index: number) => void
}

export function ExactAnswerEditor({
  answers,
  currentAnswer,
  onCurrentAnswerChange,
  onAddAnswer,
  onRemoveAnswer,
}: ExactAnswerEditorProps) {
  return (
    <>
      <div className="flex gap-2">
        <Input
          name="exam-accepted-answer"
          value={currentAnswer}
          onChange={(event) => onCurrentAnswerChange(event.target.value)}
          placeholder="Add a possible answer"
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              onAddAnswer()
            }
          }}
        />
        <Button type="button" onClick={onAddAnswer}>
          +
        </Button>
      </div>

      {answers.length > 0 && (
        <div className="border rounded-md p-2 bg-gray-0">
          <p className="font-semibold text-sm mb-2">Accepted answers:</p>
          {answers.map((answer, index) => (
            <div
              key={`${answer}-${index}`}
              className="flex justify-between items-center mb-1"
            >
              <span>{answer}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onRemoveAnswer(index)}
              >
                Delete
              </Button>
            </div>
          ))}
        </div>
      )}

      <Button type="submit" disabled={answers.length === 0}>
        Submit
      </Button>
    </>
  )
}
