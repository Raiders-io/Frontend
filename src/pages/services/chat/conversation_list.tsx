import type { Conversation } from '@/utils/types/chat'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { avatarColor, initials } from '@/utils/lib/avatar'
import { useNavigate } from 'react-router-dom'
import { UserAvatarButton } from '@/components/user/UserAvatarButton'

interface ConversationListProps {
	conversations: Conversation[]
	activeId: number | null
	onSelect: (conversationId: number) => void
	getLabel: (participantIds: string[]) => string
	getUsername: (participantIds: string[]) => string | undefined
	hasError?: boolean
}

export function ConversationList({ conversations, activeId, onSelect, getLabel, getUsername, hasError }: ConversationListProps) {
	const navigate = useNavigate()

	return (
		<aside className="flex w-72 shrink-0 flex-col border-r">
			<div className="flex h-14 shrink-0 items-center justify-between border-b px-5">
				<h2 className="text-sm font-medium text-foreground">Conversations</h2>
				<span className="font-mono text-[11px] text-muted-foreground">
					{conversations.length}
				</span>
			</div>

			<div className="flex-1 overflow-y-auto p-2">
				{hasError ? (
					<p className="px-3 py-8 text-center text-sm text-destructive">
						Impossible to load the conversations
					</p>
				) : conversations.length === 0 ? (
					<p className="px-3 py-8 text-center text-sm text-muted-foreground">
						No conversations
					</p>
				) : (
					<ul className="space-y-px">
						{conversations.map((conversation) => {
							const label = getLabel(conversation.participantIds ?? [])
							const username = getUsername(conversation.participantIds ?? [])
							const isActive = activeId === conversation.id

							return (
								<li key={conversation.id}>
									<div
										role="button"
										tabIndex={0}
										onClick={() => onSelect(conversation.id)}
										onKeyDown={(e) => {
											if (e.key === 'Enter' && e.target === e.currentTarget)
												onSelect(conversation.id)
										}}
										className={`flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors ${
											isActive ? 'bg-secondary' : 'hover:bg-muted/50'
										}`}
									>
										<UserAvatarButton
											label={`View ${label}'s profile`}
											onClick={(e) => {
												e.stopPropagation()
												navigate(`/users/${username}/`)
											}}
											disabled={!username}
											className="shrink-0"
										>
											<Avatar className="size-8 shrink-0">
												<AvatarFallback className={`text-[10px] font-medium text-white ${avatarColor(label)}`}>
													{initials(label)}
												</AvatarFallback>
											</Avatar>
										</UserAvatarButton>
										<span
											className={`truncate text-sm ${
												isActive ? 'font-medium text-foreground' : 'text-foreground/80'
											}`}
										>
											{label}
										</span>
									</div>
								</li>
							)
						})}
					</ul>
				)}
			</div>
		</aside>
	)
}