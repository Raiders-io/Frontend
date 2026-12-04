export interface ChatEffectDefinition {
  emojis: string[]
  /** Class on the wrapper; its `span` children get the matching keyframes from index.css. */
  className: string
}

/** Effect keywords typed as `<hearts>` in a message. Each one animates differently. */
export const EFFECTS = {
  hearts: { emojis: ['💖', '💕', '❤️', '💗'], className: 'chat-effect-hearts' },
  fire: { emojis: ['🔥', '✨', '🔥', '💥'], className: 'chat-effect-fire' },
  party: { emojis: ['🎉', '🥳', '🎊', '🎈'], className: 'chat-effect-party' },
  sparkle: { emojis: ['✨', '⭐', '💫', '✨'], className: 'chat-effect-sparkle' },
} satisfies Record<string, ChatEffectDefinition>

export type EffectKeyword = keyof typeof EFFECTS

export const isEffectKeyword = (value: string): value is EffectKeyword =>
  Object.prototype.hasOwnProperty.call(EFFECTS, value)
