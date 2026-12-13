import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { changePageLogin } from "@/utils/router/changePage"
import { useAuthStore } from "@/utils/stores/auth_store"
import { FriendButton } from "./FriendButton"

export type ProfileMode = "owner" | "visitor" | "guest"

export function useProfileMode(targetId: string): ProfileMode {
  const meId = useAuthStore((s) => s.user?.id)
  if (!meId) return "guest"
  return meId === targetId ? "owner" : "visitor"
}

export function LoginButton({ label = "Log in" }: { label?: string }) {
  return (
    <Button size="sm" onClick={() => changePageLogin()}>
      {label}
    </Button>
  )
}

interface UserActionsProps {
  user: { id: string; username: string }
  mode?: ProfileMode
  ownerActions?: ReactNode
  guestLabel?: string
}

export function UserActions({
  user,
  mode,
  ownerActions,
  guestLabel,
}: UserActionsProps) {
  const autoMode = useProfileMode(user.id)

  switch (mode ?? autoMode) {
    case "owner":
      return <>{ownerActions}</>
    case "visitor":
      return <FriendButton userId={user.id} username={user.username} />
    case "guest":
      return guestLabel ? <LoginButton label={guestLabel} /> : null
  }
}
