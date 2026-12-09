import { useCallback, useRef, type ReactNode } from "react"
import type { PanelImperativeHandle } from "react-resizable-panels"
import { ResizablePanel } from "@/components/ui/resizable"
import { Button } from "@/components/ui/button"
import { Eye, EyeClosed } from "lucide-react"
import { useTranslation } from 'react-i18next'

// Dragging a panel below this size snaps it closed onto a rail.
export const SNAP_THRESHOLD = "20%"
export const RAIL_SIZE = 48

interface SnapPanelProps {
  id: string
  title: string
  defaultSize: string
  /** Extra header controls, rendered before the hide button. */
  actions?: ReactNode
  /** Whether the panel is on its rail. The parent owns this and lays out the group. */
  collapsed: boolean
  /** Hides the panel onto its rail. */
  onHide: () => void
  /** Re-opens the panel from its rail. */
  onShow: () => void
  /** False when hiding would leave no open panel to take the space. */
  canCollapse?: boolean
  /** Receives the panel's imperative handle, so the parent can collapse it through the library. */
  panelRef?: (handle: PanelImperativeHandle | null) => void
  /** Reports snaps caused by dragging the separator. */
  onCollapsedChange?: (collapsed: boolean) => void
  children: ReactNode
}

export default function SnapPanel({
  id,
  title,
  defaultSize,
  actions,
  collapsed,
  onHide,
  onShow,
  canCollapse = true,
  panelRef: externalPanelRef,
  onCollapsedChange,
  children,
}: SnapPanelProps) {
  const { t } = useTranslation()
  const ownPanelRef = useRef<PanelImperativeHandle | null>(null)
  const setHandle = useCallback(
    (handle: PanelImperativeHandle | null) => {
      ownPanelRef.current = handle
      externalPanelRef?.(handle)
    },
    [externalPanelRef]
  )

  // The library's isCollapsed() compares percentages with no tolerance, so a rail set
  // by the parent can read as "open" by a rounding hair and overwrite the parent's state.
  // Comparing pixels with a 1px tolerance reports the rail reliably.
  const isOnRail = () =>
    (ownPanelRef.current?.getSize().inPixels ?? Infinity) <= RAIL_SIZE + 1

  return (
    <ResizablePanel
      id={id}
      panelRef={setHandle}
      defaultSize={defaultSize}
      minSize={SNAP_THRESHOLD}
      collapsible
      collapsedSize={RAIL_SIZE}
      onResize={() => onCollapsedChange?.(isOnRail())}
    >
      {collapsed ? (
        <button
          type="button"
          onClick={onShow}
          aria-label={t('openTitle', 'Open {{title}}', { title })}
          title={t('openTitle', 'Open {{title}}', { title })}
          className="flex h-full w-full flex-col items-center gap-3 bg-card py-4 text-muted-foreground transition-colors hover:text-foreground"
        >
          <EyeClosed className="h-4 w-4 shrink-0 -scale-x-100" />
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
              onClick={onHide}
              disabled={!canCollapse}
              aria-label={t('hideTitle', 'Hide {{title}}', { title })}
              title={canCollapse ? t('hidePanel', 'Hide panel') : t('keepAtLeastOnePanelOpen', 'Keep at least one panel open')}
              className="text-muted-foreground hover:text-foreground"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </section>
      )}
    </ResizablePanel>
  )
}
