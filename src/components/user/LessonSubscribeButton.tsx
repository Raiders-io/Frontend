import { BookmarkCheck, BookmarkPlus, BookmarkX, GraduationCap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  useLessonStatus,
  useSubscribeLesson,
  useUnsubscribeLesson,
} from "@/services/user/user_queries"
import { getErrorMessage } from "../../pages/user/utils"
import { cn } from "@/utils/lib/shadcn"

export function LessonSubscribeButton({ lessonId }: { lessonId: string }) {
  const { data: status, isPending } = useLessonStatus(lessonId)
  const subscribe = useSubscribeLesson()
  const unsubscribe = useUnsubscribeLesson()

  const busy = subscribe.isPending || unsubscribe.isPending
  const failed = subscribe.isError
    ? subscribe.error
    : unsubscribe.isError
      ? unsubscribe.error
      : null

  if (isPending || !status) {
    return <Skeleton className="h-8 w-36" />
  }

  if (status === "completed") {
    return (
      <Badge
        variant="secondary"
        className="animate-in fade-in zoom-in-95 h-8 gap-1.5 px-3 duration-300"
      >
        <GraduationCap />
        Completed
      </Badge>
    )
  }

  const subscribed = status === "ongoing"

  return (
    <div className="flex flex-col items-start gap-1.5">
      <Button
        size="sm"
        variant={subscribed ? "outline" : "default"}
        disabled={busy}
        aria-pressed={subscribed}
        onClick={() =>
          subscribed ? unsubscribe.mutate(lessonId) : subscribe.mutate(lessonId)
        }
        className={cn(
          "group min-w-36 transition-all duration-300 active:scale-95",
          subscribed &&
            "hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive",
        )}
      >
        {subscribed ? (
          <>
            <BookmarkCheck
              key="on"
              className="animate-in zoom-in-50 spin-in-12 duration-300 group-hover:hidden"
            />
            <BookmarkX
              key="x"
              className="animate-in zoom-in-50 hidden duration-200 group-hover:block"
            />
          </>
        ) : (
          <BookmarkPlus
            key="off"
            className="animate-in zoom-in-50 -spin-in-12 duration-300"
          />
        )}

        <span
          key={status}
          className="animate-in fade-in slide-in-from-bottom-1 duration-300"
        >
          {subscribed ? (
            <>
              <span className="group-hover:hidden">Subscribed</span>
              <span className="hidden group-hover:inline">Unsubscribe</span>
            </>
          ) : (
            "Subscribe"
          )}
        </span>
      </Button>

      {failed && (
        <p className="text-destructive animate-in fade-in text-xs">
          {getErrorMessage(failed, "Something went wrong")}
        </p>
      )}
    </div>
  )
}