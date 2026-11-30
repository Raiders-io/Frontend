import { useEffect, useRef, useState, type ReactNode } from "react"
import type { PanelImperativeHandle } from "react-resizable-panels"
import { ResizablePanel } from "@/components/ui/resizable"
import { Button } from "@/components/ui/button"
import { PanelLeftOpen, X } from "lucide-react"

// Dragging a panel below this size snaps it closed onto a rail.
export const SNAP_THRESHOLD = "20%"
const RAIL_SIZE = 48

interface SnapPanelProps {
  id: string
  title: string
  defaultSize: string
  /** Extra header controls, rendered before the close button. */
  actions?: ReactNode
  /** Close action. Defaults to collapsing the panel onto its rail. */
  onClose?: () => void
  /** Re-opens the panel whenever this value changes (e.g. another file is picked). */
  expandKey?: string
  children: ReactNode
}

export default function SnapPanel({
  id,
  title,
  defaultSize,
  actions,
  onClose,
  expandKey,
  children,
}: SnapPanelProps) {
  const panelRef = useRef<PanelImperativeHandle | null>(null)
  const [collapsed, setCollapsed] = useState(false)
  const lastExpandKey = useRef(expandKey)

  // Only react to a real change: calling the imperative handle on mount throws
  // "Panel constraints not found" because the group has not registered the panel yet.
  useEffect(() => {
    if (lastExpandKey.current === expandKey) return
    lastExpandKey.current = expandKey
    panelRef.current?.expand()
  }, [expandKey])

  const handleClose = () => {
    if (onClose) onClose()
    else panelRef.current?.collapse()
  }

  return (
    <ResizablePanel
      id={id}
      panelRef={panelRef}
      defaultSize={defaultSize}
      minSize={SNAP_THRESHOLD}
      collapsible
      collapsedSize={RAIL_SIZE}
      onResize={() => setCollapsed(panelRef.current?.isCollapsed() ?? false)}
    >
      {collapsed ? (
        <button
          type="button"
          onClick={() => panelRef.current?.expand()}
          aria-label={`Open ${title}`}
          title={`Open ${title}`}
          className="flex h-full w-full flex-col items-center gap-3 bg-card py-4 text-muted-foreground transition-colors hover:text-foreground"
        >
          <PanelLeftOpen className="h-4 w-4 shrink-0 -scale-x-100" />
          <span className="truncate text-xs font-semibold uppercase tracking-wide [writing-mode:vertical-rl]">
            {title}
          </span>
        </button>
      ) : (
        <section className="flex h-full min-h-0 flex-col bg-card">
          <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
            <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
              {title}
            </h2>
            {actions}
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleClose}
              aria-label={`Close ${title}`}
              title="Close"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </section>
      )}
    </ResizablePanel>
  )
}
