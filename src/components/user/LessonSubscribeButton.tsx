import { useEffect, useState} from "react"
import { BookmarkCheck, BookmarkPlus, BookmarkX, GraduationCap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  useLessonStatus,
  useSubscribeLesson,
  useUnsubscribeLesson,
} from "@/services/user/user_queries"
import { getErrorMessage } from "../../pages/user/utils"
import { cn } from "@/utils/lib/shadcn"
import { useAuthStore } from "@/utils/stores/auth_store"
import { changePageLogin } from "@/utils/router/changePage"
import { useTranslation } from 'react-i18next'

interface LessonSubscribeButtonProps {
  lessonId: string
  authorId: string
  variant?: "default" | "small"
}

export function LessonSubscribeButton({
  lessonId,
  authorId,
  variant = "default",
}: LessonSubscribeButtonProps) {
  const { t } = useTranslation()
  const small = variant === "small"

  const currentUserId = useAuthStore((s) => s.user?.id)
  const isAuthenticated = Boolean(currentUserId)
  const isOwner = Boolean(authorId && currentUserId && currentUserId === authorId)

  const { data: status, isPending } = useLessonStatus(lessonId, isAuthenticated)
  const subscribe = useSubscribeLesson()
  const unsubscribe = useUnsubscribeLesson()
  const [tipOpen, setTipOpen] = useState(false)
  const [burst, setBurst] = useState(false)

  useEffect(() => {
    if (!burst) return
    const t = setTimeout(() => setBurst(false), 700)
    return () => clearTimeout(t)
  }, [burst])

  if (isOwner) return null
  if (!isAuthenticated) {

    return (
      <TooltipProvider delayDuration={150}>
        <Tooltip open={tipOpen} onOpenChange={setTipOpen}>
          <TooltipTrigger asChild>
            <Button
              size="sm"
              variant="outline"
              aria-disabled
              aria-label={t('signInToSubscribe', 'Sign in to subscribe')}
              onClick={() => {
                setTipOpen(true)
                changePageLogin()
              }}
              className={cn(
                "text-muted-foreground",
                small ? "size-8 p-0" : "min-w-36",
              )}
            >
              <BookmarkPlus />
              {!small && "Subscribe"}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">{t('signInToSubscribeToThisLesson', 'Sign in to subscribe to this lesson')}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }

  const busy = subscribe.isPending || unsubscribe.isPending
  const failed = subscribe.isError
    ? subscribe.error
    : unsubscribe.isError
      ? unsubscribe.error
      : null

  if (isPending || !status) {
    return <Skeleton className={cn("h-8", small ? "w-8" : "w-36")} />
  }

  if (status === "completed") {
    return (
      <Badge
        variant="secondary"
        title="Completed"
        className={cn(
          "animate-in fade-in zoom-in-95 h-8 gap-1.5 duration-300",
          small ? "w-8 justify-center px-0" : "px-3",
        )}
      >
        <GraduationCap />
        {!small && "Completed"}
      </Badge>
    )
  }

  const subscribed = status === "ongoing"

  const handleClick = () => {
    if (subscribed) {
      unsubscribe.mutate(lessonId)
    } else {
      subscribe.mutate(lessonId)
      setBurst(true)
    }
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <Button
        size="sm"
        variant={subscribed ? "outline" : "default"}
        disabled={busy}
        aria-pressed={subscribed}
        aria-label={subscribed ? "Unsubscribe" : "Subscribe"}
        title={subscribed ? "Unsubscribe" : "Subscribe"}
        onClick={handleClick}
        className={cn(
          "group relative transition-all duration-300 active:scale-95",
          small ? "size-8 p-0" : "min-w-36",
          subscribed &&
            "hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive",
        )}
      >
        {/* Anneau qui pulse une seule fois à l'abonnement */}
        {burst && (
          <span
            aria-hidden
            className="bg-primary/40 pointer-events-none absolute inset-0 animate-ping rounded-md [animation-iteration-count:1]"
          />
        )}

        {subscribed ? (
          <>
            <BookmarkCheck
              key="on"
              className={cn(
                "animate-in zoom-in-0 spin-in-12 ease-out group-hover:hidden",
                burst ? "duration-500" : "duration-300",
              )}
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

        {!small && (
          <span
            key={status}
            className="animate-in fade-in slide-in-from-bottom-1 duration-300"
          >
            {subscribed ? (
              <>
                <span className="group-hover:hidden">{t('subscribed', 'Subscribed')}</span>
                <span className="hidden group-hover:inline">{t('unsubscribe', 'Unsubscribe')}</span>
              </>
            ) : (
              "Subscribe"
            )}
          </span>
        )}
      </Button>

      {failed && (
        <p className="text-destructive animate-in fade-in text-xs">
          {getErrorMessage(failed, "Something went wrong")}
        </p>
      )}
    </div>
  )
}