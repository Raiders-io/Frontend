import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AtSign, BookOpen, SendHorizonal, Sparkles, type LucideIcon } from 'lucide-react'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { UserAvatar } from '@/components/user/UserAvatar'
import { useFriendships } from '@/services/user/user_queries'
import { userService } from '@/services/user/user_service'
import { lessonService } from '@/services/lesson_service'
import { useDebouncedValue } from '@/utils/hooks/useDebouncedValue'
import { cn } from '@/utils/lib/shadcn'
import { getDisplayName } from '@/utils/lib/user'
import { PATHS } from '@/utils/router/paths'
import type { PublicProfile } from '@/utils/types/user'
import { EFFECTS, type EffectKeyword } from './effects'

/* -------------------------------------------------------------------------- */
/*                               Token detection                              */
/* -------------------------------------------------------------------------- */

export type Token =
  | { kind: 'mention'; start: number; query: string }
  | { kind: 'command'; start: number; command: string; query: string; hasArg: boolean }

const MENTION_CHAR = /[A-Za-z0-9._-]/
const COMMAND_TAIL = /^\/([a-z]*)(?:\s(.*))?$/i

/**
 * The autocomplete token the caret is in, if any. Only triggers where a human means it:
 * `@` at the start of a word, `/` at the start of a line or after whitespace.
 * `a@b`, `https://…` and `yes/no` never open a menu.
 */
function tokenAt(text: string, pos: number): Token | null {
  const before = text.slice(0, pos)

  // Mention: `@` followed only by name characters, itself at a word start.
  let i = before.length
  while (i > 0 && MENTION_CHAR.test(before[i - 1])) i -= 1
  if (i > 0 && before[i - 1] === '@' && (i - 1 === 0 || /\s/.test(before[i - 2]))) {
    return { kind: 'mention', start: i - 1, query: before.slice(i) }
  }

  // Command: the last `/` on the current line that starts a word and whose tail parses.
  const lineStart = before.lastIndexOf('\n') + 1
  let found: Token | null = null
  for (let idx = before.indexOf('/', lineStart); idx !== -1; idx = before.indexOf('/', idx + 1)) {
    if (idx > lineStart && !/\s/.test(before[idx - 1])) continue
    const match = COMMAND_TAIL.exec(before.slice(idx))
    if (!match) continue
    const [, command, arg] = match
    found = {
      kind: 'command',
      start: idx,
      command: command.toLowerCase(),
      query: arg?.trim() ?? '',
      hasArg: arg !== undefined,
    }
  }
  return found
}

/* -------------------------------------------------------------------------- */
/*                                  Options                                   */
/* -------------------------------------------------------------------------- */

interface Option {
  key: string
  group: 'Friends' | 'Everyone' | 'Commands' | 'Lessons'
  label: string
  description?: string
  profile?: PublicProfile
  icon?: LucideIcon
  /** Text that replaces the token, from its start to the caret. */
  insert: string
}

const COMMAND_OPTIONS: Option[] = [
  {
    key: 'cmd-lesson',
    group: 'Commands',
    label: '/lesson',
    description: 'Link a lesson by its title',
    icon: BookOpen,
    insert: '/lesson ',
  },
  ...(Object.keys(EFFECTS) as EffectKeyword[]).map(
    (keyword): Option => ({
      key: `cmd-${keyword}`,
      group: 'Commands',
      label: `/${keyword}`,
      description: `Animated ${keyword} over your message`,
      icon: Sparkles,
      insert: `<${keyword}> `,
    }),
  ),
]

const MAX_FRIENDS = 5
const MAX_USERS = 5

const prevent = (event: { preventDefault: () => void }) => event.preventDefault()

/* -------------------------------------------------------------------------- */
/*                                  Composer                                  */
/* -------------------------------------------------------------------------- */

interface ComposerProps {
  placeholder: string
  onSend: (content: string) => void
}

/** Keyed by conversation in the parent, so the draft resets when the conversation changes. */
export function Composer({ placeholder, onSend }: ComposerProps) {
  const [draft, setDraft] = useState('')
  const [caret, setCaret] = useState(0)
  const [highlight, setHighlight] = useState(0)
  const [dismissedKey, setDismissedKey] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const pendingCaret = useRef<number | null>(null)

  const canSend = draft.trim().length > 0
  const token = tokenAt(draft, Math.min(caret, draft.length))
  const tokenKey = token ? `${token.kind}:${token.start}` : null

  // Mention search: friends first (local), then everyone (debounced server search).
  const mentionQuery = token?.kind === 'mention' ? token.query : ''
  const debouncedMention = useDebouncedValue(mentionQuery, 250)
  const friendsQuery = useFriendships()
  const usersQuery = useQuery({
    queryKey: ['chat', 'autocomplete', 'users', debouncedMention],
    queryFn: ({ signal }) =>
      userService.searchUsers(debouncedMention, { page: 1, limit: MAX_USERS }, signal).then((r) => r.data),
    enabled: token?.kind === 'mention' && debouncedMention.length > 0,
  })

  // Lesson search: only once `/lesson ` has an argument.
  const lessonQuery = token?.kind === 'command' && token.command === 'lesson' && token.hasArg ? token.query : ''
  const debouncedLesson = useDebouncedValue(lessonQuery, 250)
  const lessonsQuery = useQuery({
    queryKey: ['chat', 'autocomplete', 'lessons', debouncedLesson],
    queryFn: ({ signal }) =>
      lessonService.searchLessons({ title: debouncedLesson, limit: 5 }, signal).then((r) => r.data),
    enabled: lessonQuery.length > 0 && debouncedLesson.length > 0,
  })

  const options = useMemo<Option[]>(() => {
    if (!token) return []

    if (token.kind === 'mention') {
      const q = token.query.toLowerCase()
      const friends = (friendsQuery.data?.friends ?? [])
        .filter((f) => {
          if (!q) return true
          return f.username.toLowerCase().includes(q) || getDisplayName(f).toLowerCase().includes(q)
        })
        .slice(0, MAX_FRIENDS)
      const friendIds = new Set(friends.map((f) => f.id))

      const friendOptions: Option[] = friends.map((f) => ({
        key: `friend-${f.id}`,
        group: 'Friends',
        label: getDisplayName(f) || f.username,
        description: `@${f.username}`,
        profile: f,
        insert: `@${f.username} `,
      }))

      // Everyone else, from the server search, minus people already listed as friends.
      const userOptions: Option[] = mentionQuery
        ? (usersQuery.data ?? [])
            .filter((u) => !friendIds.has(u.id))
            .map((u) => ({
              key: `user-${u.id}`,
              group: 'Everyone',
              label: getDisplayName(u) || u.username,
              description: `@${u.username}`,
              profile: u,
              insert: `@${u.username} `,
            }))
        : []

      return [...friendOptions, ...userOptions]
    }

    if (token.hasArg) {
      if (token.command !== 'lesson' || !token.query) return []
      return (lessonsQuery.data ?? []).map((lesson) => ({
        key: `lesson-${lesson.lessonId}`,
        group: 'Lessons',
        label: lesson.title,
        description: `by ${lesson.author.username}`,
        icon: BookOpen,
        insert: `[${lesson.title}](${PATHS.lessonView(lesson.author.username, lesson.slug)}) `,
      }))
    }

    return COMMAND_OPTIONS.filter((option) => option.label.slice(1).startsWith(token.command))
  }, [token, mentionQuery, friendsQuery.data, usersQuery.data, lessonsQuery.data])

  // Hint and loading state for the two modes that can have no rows yet.
  const lessonHint = token?.kind === 'command' && token.command === 'lesson' && token.hasArg && !token.query
  const loading =
    (token?.kind === 'mention' && usersQuery.isFetching && options.length === 0) ||
    (lessonQuery.length > 0 && lessonsQuery.isFetching && options.length === 0)

  const isOpen =
    token !== null &&
    dismissedKey !== tokenKey &&
    (options.length > 0 || lessonHint || loading)
  const canAccept = isOpen && options.length > 0
  const activeIndex = Math.min(highlight, Math.max(options.length - 1, 0))

  // Keep the caret where an accepted insert left it. Runs after React writes the new draft.
  useEffect(() => {
    if (pendingCaret.current === null) return
    const el = textareaRef.current
    if (el) el.setSelectionRange(pendingCaret.current, pendingCaret.current)
    pendingCaret.current = null
  }, [draft])

  const syncCaret = (el: HTMLTextAreaElement) => setCaret(el.selectionStart ?? el.value.length)

  const accept = (option: Option) => {
    const pos = Math.min(caret, draft.length)
    const current = tokenAt(draft, pos)
    if (!current) return
    const next = draft.slice(0, current.start) + option.insert + draft.slice(pos)
    const nextCaret = current.start + option.insert.length
    pendingCaret.current = nextCaret
    setDraft(next)
    setCaret(nextCaret)
    setDismissedKey(null)
    setHighlight(0)
  }

  const submit = (event?: FormEvent) => {
    event?.preventDefault()
    const content = draft.trim()
    if (!content) return
    onSend(content)
    setDraft('')
    setCaret(0)
    setDismissedKey(null)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return

    if (canAccept) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        setHighlight((activeIndex + step + options.length) % options.length)
        return
      }
      if ((event.key === 'Enter' && !event.shiftKey) || event.key === 'Tab') {
        event.preventDefault()
        accept(options[activeIndex])
        return
      }
    }

    if (isOpen && event.key === 'Escape') {
      event.preventDefault()
      setDismissedKey(tokenKey)
      return
    }

    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form onSubmit={submit} className="shrink-0 border-t p-3 md:p-4">
      <Popover open={isOpen}>
        <PopoverAnchor asChild>
          <InputGroup className="h-auto min-h-10 items-end">
            <InputGroupTextarea
              ref={textareaRef}
              rows={1}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value)
                syncCaret(e.target)
                setHighlight(0)
                setDismissedKey(null)
              }}
              onSelect={(e) => syncCaret(e.currentTarget)}
              onClick={(e) => syncCaret(e.currentTarget)}
              onKeyDown={onKeyDown}
              placeholder={placeholder}
              aria-label="Message"
              aria-autocomplete="list"
              aria-expanded={isOpen}
              className="max-h-40 field-sizing-content min-h-10"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                type="submit"
                variant="default"
                size="icon-sm"
                disabled={!canSend}
                aria-label="Send message"
              >
                <SendHorizonal />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </PopoverAnchor>

        <PopoverContent
          side="top"
          align="start"
          sideOffset={6}
          className="w-(--radix-popover-trigger-width) gap-0 p-1"
          onOpenAutoFocus={prevent}
          onCloseAutoFocus={prevent}
          onMouseDown={prevent}
        >
          {options.length === 0 && lessonHint && (
            <span className="m-0 block px-2 py-1.5 text-xs text-muted-foreground">Type to search lessons…</span>
          )}
          {options.length === 0 && loading && (
            <span className="m-0 block px-2 py-1.5 text-xs text-muted-foreground">Searching…</span>
          )}

          <div role="listbox" aria-label="Suggestions" className="flex max-h-64 flex-col overflow-y-auto">
            {options.map((option, index) => {
              const previous = options[index - 1]
              const showGroup = previous?.group !== option.group
              const Icon = option.icon
              const active = index === activeIndex

              return (
                <div key={option.key}>
                  {showGroup && (
                    <span className="m-0 block px-2 pt-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                      {option.group}
                    </span>
                  )}
                  <button
                    type="button"
                    role="option"
                    tabIndex={-1}
                    aria-selected={active}
                    onMouseDown={prevent}
                    onMouseEnter={() => setHighlight(index)}
                    onClick={() => accept(option)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm outline-none',
                      active ? 'bg-accent text-accent-foreground' : 'hover:bg-muted',
                    )}
                  >
                    {option.profile ? (
                      <UserAvatar user={option.profile} className="size-6 shrink-0" />
                    ) : Icon ? (
                      <Icon className="size-4 shrink-0 text-muted-foreground" />
                    ) : (
                      <AtSign className="size-4 shrink-0 text-muted-foreground" />
                    )}
                    <span className="min-w-0 flex-1 truncate font-medium">{option.label}</span>
                    {option.description && (
                      <span className="shrink-0 truncate text-xs text-muted-foreground">{option.description}</span>
                    )}
                  </button>
                </div>
              )
            })}
          </div>
        </PopoverContent>
      </Popover>

      <span className="mt-1.5 hidden items-center gap-1 px-1 text-[11px] text-muted-foreground md:flex">
        <Kbd>Enter</Kbd> send · <Kbd>Shift</Kbd>+<Kbd>Enter</Kbd> new line · <Kbd>@</Kbd> mention ·{' '}
        <Kbd>/</Kbd> commands
      </span>
    </form>
  )
}
