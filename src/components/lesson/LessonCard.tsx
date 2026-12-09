import { useTranslation } from 'react-i18next'
import type { ReactNode } from "react"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { BookOpen, ChevronDown } from "lucide-react"
import { cn } from "@/utils/lib/shadcn"
import type { Lesson } from "@/utils/types/lesson"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible"
import { PATHS } from "@/utils/router/paths"
import type { CardVariant } from "@/utils/types/common"
import { MarkdownContent } from "@/components/MarkdownContent"
import { UserAvatar } from "@/components/user/UserAvatar"
import { UserAvatarButton } from "@/components/user/UserAvatarButton"


interface LessonCardProps {
  lesson: Lesson
  variant?: CardVariant
  expandThreshold?: number
  actions?: ReactNode
  className?: string
}

/**
 * Shared look for every variant.
 *
 *  - Contrast: solid card surface + visible border + shadow, so the card
 *    stands out from the (tinted) panel behind it.
 *  - Reading overlay: a soft tint (::after) and a primary-coloured border/ring
 *    appear on hover and keyboard focus, so the card being read is obvious.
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
 *  ① Title  – no dashed border / rounded box / hover shadow
 *  ② Hierarchy – clear title → description → expand → tags → footer
 *  ③ Expand  – own line with consistent spacing
 *  ④ Small   – tighter header padding & title size
 *  ⑤ Tags    – shared wrapping row, consistent gap
 *  ⑥ Footer  – subtle divider, quieter type
 *  ⑦ Preview – icon+title+desc | tags | metadata | actions (wraps in narrow lists)
 *  ⑧ Meta    – author as a bold inline link, never a boxed action
 *  ⑨ Safety  – min-w-0, truncation, empty-state guards
 *  ⑩ Actions – reserved right-hand column, stacked vertically (no overlap)
 */
const lessonStyle = {
  /*
   * Widths: cards are `w-full` so they always fit the grid cell they are
   * placed in (fixed widths like w-80 overflowed narrow cells and overlapped
   * their neighbours). `min-w-0` lets them shrink inside flex/grid parents.
   * The preview card spans the entire line.
   */
  base: {
    default: "relative w-full min-w-0 h-80 flex-col gap-2 overflow-hidden py-3",
    preview:
      "relative w-full min-w-0 min-h-20 flex-row flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3",
    small: "relative w-full max-w-64 min-w-0 h-64 flex-col gap-1.5 overflow-hidden py-2.5",
  },

  /* ⑩ right-hand column; alignment of the stacked buttons inside it */
  Actions: {
    default: "items-end",
    preview: "items-end",
    small: "items-end",
  },

  /* ④ small header is tighter; ⑩ header is a row so actions reserve width */
  Header: {
    default: "flex shrink-0 flex-row items-start gap-2 px-4 pb-0",
    preview: "",
    small: "flex shrink-0 flex-row items-start gap-2 px-3 pb-0",
  },

  /* ① plain text – the Link itself is the interactive element */
  Title: {
    default: "line-clamp-2 text-xl font-bold leading-snug",
    preview: "truncate text-base font-bold leading-snug",
    small: "line-clamp-2 text-base font-bold leading-snug",
  },

  /* ②③ scrollable description area with its own gap for the trigger */
  DescriptionScroll: {
    default: "min-h-0 flex-1 flex flex-col gap-1.5 overflow-y-auto px-4",
    preview: "",
    small: "",
  },

  Description: {
    default: "line-clamp-4 text-pretty text-sm leading-relaxed text-muted-foreground",
    preview: "min-w-0 text-sm text-muted-foreground",
    small: "line-clamp-3 text-pretty text-xs leading-relaxed text-muted-foreground",
  },

  /* markdown inside the description: drop trailing paragraph margins so the
     box hugs its text (keeps the row vertically centred); preview is one
     truncated line */
  DescriptionMarkdown: {
    default: "box-border [&_p:last-child]:mb-0",
    preview: "box-border",
    small: "box-border [&_p:last-child]:mb-0",
  },

  /* ⑤ shared tag row – wraps, consistent gap, shrinkable for narrow lists */
  Tags: {
    default: "flex flex-wrap gap-1.5",
    preview: "flex min-w-0 flex-wrap items-center gap-1.5",
    small: "flex flex-wrap gap-1.5",
  },

  /* ⑥ subtle divider + quieter type */
  Footer: {
    default:
      "mt-auto shrink-0 flex-col items-start gap-1 border-t border-border/60 px-4 py-2",
    preview: "",
    small: "mt-auto shrink-0 flex-col items-start gap-1 border-t border-border/60 px-3 py-1.5",
  },

  Dates: {
    default: "flex flex-wrap gap-x-3 text-xs text-muted-foreground/70",
    preview: "shrink-0 text-right text-xs text-muted-foreground/70",
    small: "text-xs text-muted-foreground/70",
  },
}

/* How many tags each variant shows (undefined = all) */
const TAG_LIMIT: Record<CardVariant, number | undefined> = {
  default: undefined,
  small: 2,
  preview: 2,
}

/* First non-empty line of a markdown description, with markup stripped */
const previewSummary = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean)
    ?.replace(/^[#>*+\-\s]+/, "")
    .replace(/[*_`~[\]]/g, "") ?? ""

const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    new Date(value)
  )

export default function LessonCard({
  lesson,
  variant = "default",
  expandThreshold = 120,
  actions,
  className,
}: LessonCardProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { author, title, slug, tags, createdAt, updatedAt } = lesson
  const description = lesson.description?.trim()
  const isPreview = variant === "preview"
  const isDefault = variant === "default"
  const canExpand =
    isDefault && !!description && description.length > expandThreshold
  const limit = TAG_LIMIT[variant]
  const visibleTags = limit === undefined ? tags : tags.slice(0, limit)
  const hiddenTagCount = tags.length - visibleTags.length
  const createdLabel = createdAt ? formatDate(createdAt) : null
  const updatedLabel = updatedAt ? formatDate(updatedAt) : null

  // ---------- Shared pieces ----------

  /* ⑩ the actions live in their own vertical column on the right */
  const actionsColumn = actions && (
    <div
      className={cn(
        "relative z-20 flex shrink-0 flex-col gap-1",
        lessonStyle.Actions[variant]
      )}
    >
      {actions}
    </div>
  )

  /* ① the title is plain text; the whole-card overlay Link (added in the
     return) is the interactive element. It underlines whenever the card is
     hovered, signalling the clickable surface. */
  const titleNode = (
    <CardTitle className={lessonStyle.Title[variant]}>
      <span className="text-primary underline-offset-4 group-hover/card:underline">
        {title}
      </span>
    </CardTitle>
  )

  /* ⑨ explicit empty-state for missing description */
  const fullDescriptionNode = description ? (
    <CardDescription
      className={cn(
        lessonStyle.Description[variant],
        "rounded-md bg-muted/25 px-2 py-1",
        isDefault && open && "line-clamp-none"
      )}
    >
      <MarkdownContent
        content={description}
        className={lessonStyle.DescriptionMarkdown[variant]}
      />
    </CardDescription>
  ) : (
    <CardDescription
      className={cn(lessonStyle.Description[variant], "italic opacity-50")}
    >
      {t('noDescription', 'No description')}
    </CardDescription>
  )

  /* preview: one short plain-text line, so the row stays compact */
  const descriptionNode =
    isPreview && description ? (
      <CardDescription
        className={cn(
          lessonStyle.Description[variant],
          "truncate rounded-md bg-muted/25 px-2 py-1"
        )}
      >
        {previewSummary(description)}
      </CardDescription>
    ) : (
      fullDescriptionNode
    )

  /* ⑤ consistent badge sizing across every variant */
  const tagsNode =
    tags.length > 0 && (
      <div className={lessonStyle.Tags[variant]}>
        {visibleTags.map((tag) => (
          <Badge key={tag.id} variant="secondary" className="text-[0.7rem]">
            {tag.name}
          </Badge>
        ))}
        {hiddenTagCount > 0 && (
          <Badge variant="outline" className="text-[0.7rem]">{t('hiddentagcount', '+{{hiddenTagCount}}', { hiddenTagCount })}</Badge>
        )}
      </div>
    )

  /* ⑧ author = round avatar button + name, both open the author's profile */
  const authorNode = author && (
    <div className="flex min-w-0 items-center gap-2">
      <UserAvatarButton
        label={t('viewUsernamesProfile', 'View {{username}}\'s profile', { username: author.username })}
        onClick={() => navigate(`/users/${author.username}/`)}
        className="relative z-20 h-8 w-8 shrink-0"
      >
        <UserAvatar
          user={{
            id: author.id,
            username: author.username,
            firstname: null,
            lastname: null,
            avatarUpdatedAt: null,
          }}
          className="h-7 w-7"
          fallbackClassName="text-xs"
        />
      </UserAvatarButton>
      <Link
        to={`/users/${author.username}/`}
        className="relative z-20 min-w-0 truncate text-sm font-semibold text-foreground underline-offset-2 hover:underline"
      >
        {author.username}
      </Link>
    </div>
  )

  const datesNode = (() => {
    if (isDefault) {
      if (!createdLabel && !updatedLabel) return null
      return (
        <p className={lessonStyle.Dates[variant]}>
          {createdLabel && <span>{t('createdCreatedlabel', 'Created {{createdLabel}}', { createdLabel })}</span>}
          {updatedLabel && <span>{t('updatedUpdatedlabel', 'Updated {{updatedLabel}}', { updatedLabel })}</span>}
        </p>
      )
    }
    const last = updatedLabel ?? createdLabel
    if (!last) return null
    return (
      <p className={lessonStyle.Dates[variant]}>
        {updatedLabel ? t("updatedWord", "Updated") : t("createdWord", "Created")} {last}
      </p>
    )
  })()

  /* ③ trigger sits on its own line thanks to the flex-col parent */
  const expandTrigger = canExpand && (
    <CollapsibleTrigger asChild>
      <Button
        variant="link"
        size="sm"
        className="relative z-20 h-auto w-fit gap-1 p-0 text-xs text-muted-foreground/70 hover:text-foreground"
      >
        {open ? t("showLess", "Show less") : t("showMore", "Show more")}
        <ChevronDown
          className={cn("size-3 transition-transform", open && "rotate-180")}
        />
      </Button>
    </CollapsibleTrigger>
  )

  // ---------- CardVariant layouts ----------

  const headerCardVariant = () => {
    if (isPreview) {
      /* ⑦ one flat, wrappable row spanning the whole line:
         icon | title+summary | tags | metadata | actions(right) */
      return (
        <>
          <BookOpen className="size-7 shrink-0 text-muted-foreground" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {titleNode}
            {descriptionNode}
          </div>
          {tagsNode}
          <div className="flex min-w-0 shrink-0 flex-col items-end gap-0.5 pl-2">
            {authorNode}
            {datesNode}
          </div>
          {actionsColumn}
        </>
      )
    }

    if (isDefault) {
      /* ②⑩ title fixed on the left, actions reserve the right gutter,
         description scrolls between title and tags/footer */
      return (
        <>
          <CardHeader className={lessonStyle.Header[variant]}>
            <div className="min-w-0 flex-1">{titleNode}</div>
            {actionsColumn}
          </CardHeader>
          <Collapsible
            open={open}
            onOpenChange={setOpen}
            // When expanded the description can scroll, so lift it above the
            // overlay link to let the mouse wheel reach it
            className={cn(
              lessonStyle.DescriptionScroll[variant],
              open && "relative z-20"
            )}
          >
            {descriptionNode}
            {expandTrigger}
          </Collapsible>
        </>
      )
    }

    /* small – ④ tighter header, ⑩ actions column on the right */
    return (
      <CardHeader className={lessonStyle.Header[variant]}>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {titleNode}
          {descriptionNode}
        </div>
        {actionsColumn}
      </CardHeader>
    )
  }

  const footerCardVariant = () => {
    // Preview keeps everything in the single row above
    if (isPreview) return null
    /* small: tags sit just above the footer divider, pushed down with mt-auto */
    if (!isDefault) {
      return (
        <>
          {tagsNode && <div className="mt-auto px-3 pb-1.5">{tagsNode}</div>}
          <CardFooter
            className={cn(lessonStyle.Footer[variant], tagsNode && "mt-0")}
          >
            {datesNode}
          </CardFooter>
        </>
      )
    }
    /* ⑥ tags sit just above the footer divider */
    return (
      <>
        {tagsNode && <div className="mt-auto px-4 pb-1.5">{tagsNode}</div>}
        <CardFooter className={cn(lessonStyle.Footer[variant], tagsNode && "mt-0")}>
          {authorNode}
          {datesNode}
        </CardFooter>
      </>
    )
  }

  return (
    <Card className={cn(lessonStyle.base[variant], cardSurface, className)}>
      <Link
        to={PATHS.lessonView(author.username, slug)}
        className="absolute inset-0 z-10 rounded-[inherit] focus-visible:outline-none"
        aria-label={t('viewLessonTitle', 'View lesson {{title}}', { title })}
      />
      {headerCardVariant()}
      {footerCardVariant()}
    </Card>
  )
}
