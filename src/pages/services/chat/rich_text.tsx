import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PATHS } from '@/utils/router/paths'
import { EFFECTS, isEffectKeyword, type EffectKeyword } from './effects'

/** Emojis that loop over the message, each one staggered so the effect feels alive. */
function ChatEffect({ keyword }: { keyword: EffectKeyword }) {
  const { emojis, className } = EFFECTS[keyword]

  return (
    <span role="img" aria-label={keyword} className={`chat-effect inline-flex align-middle ${className}`}>
      {emojis.map((emoji, i) => (
        <span key={i} className="inline-block text-lg leading-none" style={{ animationDelay: `${i * 150}ms` }}>
          {emoji}
        </span>
      ))}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 Hypertext                                  */
/* -------------------------------------------------------------------------- */

/** Strips trailing punctuation that is rarely part of the URL itself. */
function trimUrl(url: string): string {
  let end = url.length
  while (end > 0 && '.,;:!?'.includes(url[end - 1])) end -= 1
  if (end > 0 && url[end - 1] === ')') {
    const opens = (url.slice(0, end).match(/\(/g) ?? []).length
    const closes = (url.slice(0, end).match(/\)/g) ?? []).length
    if (closes > opens) end -= 1
  }
  return url.slice(0, end)
}

/**
 * One master pattern, first alternative wins:
 *  - `[text](url)`   markdown link (internal when the url starts with `/`)
 *  - `https://…`     absolute URL
 *  - `@username`     mention
 *  - `<keyword>`     effect token (only rendered when it is a known effect)
 */
const RICH_TOKEN_RE =
  /\[(?<mdText>[^\]]+)\]\((?<mdUrl>[^)\s]+)\)|(?<url>https?:\/\/[^\s<>"'`]+)|(?<mention>@[A-Za-z0-9][A-Za-z0-9._-]*)|<(?<effect>[a-z]+)>/g

const LINK_CLASS = 'font-medium underline underline-offset-2'

/** Renders message text: links, mentions and effect tokens become hypertext or animations. */
export function MessageText({ content }: { content: string }) {
  const parts: ReactNode[] = []
  let lastIndex = 0

  for (const match of content.matchAll(RICH_TOKEN_RE)) {
    const [full] = match
    const index = match.index ?? 0
    const groups = match.groups ?? {}
    const key = `${index}-${full}`

    // Unknown `<foo>` tokens are not consumed: they stay as literal text.
    if (groups.effect !== undefined && !isEffectKeyword(groups.effect)) continue

    if (index > lastIndex) parts.push(content.slice(lastIndex, index))

    if (groups.mdText !== undefined && groups.mdUrl !== undefined) {
      const { mdText, mdUrl } = groups
      if (mdUrl.startsWith('/') && !mdUrl.startsWith('//')) {
        parts.push(
          <Link key={key} to={mdUrl} className={LINK_CLASS}>
            {mdText}
          </Link>,
        )
      } else if (/^https?:\/\//.test(mdUrl)) {
        parts.push(
          <a key={key} href={mdUrl} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
            {mdText}
          </a>,
        )
      } else {
        // Anything else (javascript:, mailto:, relative paths) stays as literal text.
        parts.push(full)
      }
    } else if (groups.url !== undefined) {
      const url = trimUrl(groups.url)
      parts.push(
        <a key={key} href={url} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {url}
        </a>,
      )
    } else if (groups.mention !== undefined) {
      parts.push(
        <Link key={key} to={PATHS.user(groups.mention.slice(1))} className={LINK_CLASS}>
          {groups.mention}
        </Link>,
      )
    } else if (groups.effect !== undefined && isEffectKeyword(groups.effect)) {
      parts.push(<ChatEffect key={key} keyword={groups.effect} />)
    }

    lastIndex = index + full.length
  }

  if (lastIndex < content.length) parts.push(content.slice(lastIndex))

  return <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{parts}</span>
}
