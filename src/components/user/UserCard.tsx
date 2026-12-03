import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { cn } from "@/utils/lib/shadcn"
import type { UserSearchResult } from "@/utils/types/user"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Card,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { PATHS } from "@/utils/router/paths"
import type { CardVariant } from "@/utils/types/common"
import { avatarColor, getDisplayName, getInitials } from "@/utils/lib/user"


interface UserCardProps {
  user: UserSearchResult
  variant?: CardVariant
  actions?: ReactNode
  className?: string
}

/**
 * Shared look for every variant (mirrors LessonCard).
 *
 *  - Contrast: solid card surface + visible border + shadow, so the card
 *    stands out from the (tinted) panel behind it.
 *  - Reading overlay: a soft tint (::after) and a primary-coloured border/ring
 *    appear on hover and keyboard focus, so the card being viewed is obvious.
 *    The overlay ignores pointer events, so links and buttons still work.
 */
const cardSurface = [
  "group/card border border-border bg-card shadow-sm",
  "transition-[box-shadow,border-color,opacity] duration-200",
  "hover:border-primary/50 hover:shadow-md",
  "focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/30",
  "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit]",
  "after:bg-primary/5 after:opacity-0 after:transition-opacity after:duration-200",
  "hover:after:opacity-100 focus-within:after:opacity-100",
].join(" ")

/**
 * One entry per slot, one class string per variant.
 *
 *  ① Title    – display name, underlined on card hover (no boxed title)
 *  ② Handle   – @username under the name, muted
 *  ③ Avatar   – image or initials fallback, sized per variant
 *  ④ Small    – tighter header padding & title size
 *  ⑤ Preview  – avatar | name+handle | actions (one flat row, wraps narrow)
 *  ⑥ Safety   – min-w-0, truncation, fallback name when no first/last name
 *  ⑦ Actions  – reserved right-hand column, stacked vertically (no overlap)
 */
const userStyle = {
  /*
   * Widths: cards are `w-full` so they always fit the grid cell they are
   * placed in. `min-w-0` lets them shrink inside flex/grid parents.
   */
  base: {
    default: "relative w-full min-w-0 flex-col gap-2 overflow-hidden py-3",
    preview:
      "relative w-full min-w-0 flex-row flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3",
    small: "relative w-full max-w-64 min-w-0 flex-col gap-1.5 overflow-hidden py-2.5",
  },

  /* ⑦ right-hand column; alignment of the stacked buttons inside it */
  Actions: {
    default: "items-end",
    preview: "items-end",
    small: "items-end",
  },

  /* ④ small header is tighter; ⑦ header is a row so actions reserve width */
  Header: {
    default: "flex shrink-0 flex-row items-start gap-3 px-4 pb-0",
    preview: "",
    small: "flex shrink-0 flex-row items-start gap-2 px-3 pb-0",
  },

  /* ③ avatar size per variant */
  Avatar: {
    default: "size-14 text-lg",
    preview: "size-10 text-sm",
    small: "size-9 text-xs",
  },

  /* ① plain text – the whole-card Link is the interactive element */
  Title: {
    default: "truncate text-lg font-bold leading-snug",
    preview: "truncate text-base font-bold leading-snug",
    small: "truncate text-base font-bold leading-snug",
  },

  /* ② muted handle under the name */
  Handle: {
    default: "truncate text-sm text-muted-foreground",
    preview: "truncate text-xs text-muted-foreground",
    small: "truncate text-xs text-muted-foreground",
  },

  /* ⑤ preview's name block fills the middle of the row */
  Identity: {
    default: "flex min-w-0 flex-1 flex-col gap-0.5",
    preview: "flex min-w-0 flex-1 flex-col gap-0.5",
    small: "flex min-w-0 flex-1 flex-col gap-0.5",
  },
}

export default function UserCard({
  user,
  variant = "default",
  actions,
  className,
}: UserCardProps) {
  const { id, username, avatar_url } = user
  const displayName = getDisplayName(user)
  const title = displayName || username
  const showHandle = displayName !== ""
  const isPreview = variant === "preview"

  // ---------- Shared pieces ----------

  /* ⑦ the actions live in their own vertical column on the right */
  const actionsColumn = actions && (
    <div
      className={cn(
        "relative z-20 flex shrink-0 flex-col gap-1",
        userStyle.Actions[variant]
      )}
    >
      {actions}
    </div>
  )

  /* ③ image when available, otherwise initials on a stable colour */
  const avatarNode = (
    <Avatar className={cn(userStyle.Avatar[variant], "shrink-0")}>
      <AvatarImage src={avatar_url ?? undefined} alt={username} />
      <AvatarFallback
        className={cn(
          "font-medium text-mist-50",
          avatarColor(id)
        )}
      >
        {getInitials(user)}
      </AvatarFallback>
    </Avatar>
  )

  /* ① the name is plain text; the whole-card overlay Link is the target.
     It underlines whenever the card is hovered. */
  const titleNode = (
    <CardTitle className={userStyle.Title[variant]}>
      <span className="text-primary underline-offset-4 group-hover/card:underline">
        {title}
      </span>
    </CardTitle>
  )

  /* ② @username shown under the display name (skipped when it is the title) */
  const handleNode = showHandle && (
    <p className={userStyle.Handle[variant]}>@{username}</p>
  )

  const identityNode = (
    <div className={userStyle.Identity[variant]}>
      {titleNode}
      {handleNode}
    </div>
  )

  // ---------- CardVariant layouts ----------

  const headerCardVariant = () => {
    if (isPreview) {
      /* ⑤ one flat, wrappable row: avatar | name+handle | actions(right) */
      return (
        <>
          {avatarNode}
          {identityNode}
          {actionsColumn}
        </>
      )
    }

    /* default & small – avatar + name on the left, actions reserve the right */
    return (
      <CardHeader className={userStyle.Header[variant]}>
        {avatarNode}
        <div className="min-w-0 flex-1">{identityNode}</div>
        {actionsColumn}
      </CardHeader>
    )
  }

  return (
    <Card className={cn(userStyle.base[variant], cardSurface, className)}>
      <Link
        to={PATHS.user(username)}
        className="absolute inset-0 z-10 rounded-[inherit] focus-visible:outline-none"
        aria-label={`View profile of ${title}`}
      />
      {headerCardVariant()}
    </Card>
  )
}
