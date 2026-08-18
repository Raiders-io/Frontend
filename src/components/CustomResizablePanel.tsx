import { Button } from "@/components/ui/button"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react"
import type { GroupProps } from "react-resizable-panels"
import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react"
import { useTranslation } from 'react-i18next'
import i18next from 'i18next'

interface ResizableZonesContextType {
  LeftZoneVisible: boolean
  setLeftZoneVisible: Dispatch<SetStateAction<boolean>>
  RightZoneVisible: boolean
  setRightZoneVisible: Dispatch<SetStateAction<boolean>>
}

const ResizableZonesContext = createContext<ResizableZonesContextType | null>(
  null,
)

function useResizableZones(): ResizableZonesContextType {
  const ctx = useContext(ResizableZonesContext)
  if (!ctx) {
    throw new Error(
      i18next.t('customresizablepanelleftzone_handle_must', 'CustomResizablePanelLeftZone/B/Handle doit être utilisé à l\'intérieur de CustomResizablePanelGroup'),
    )
  }
  return ctx
}

export function CustomResizablePanelGroup({
  children,
  groupRef,
}: {
  children: ReactNode
  groupRef?: GroupProps["groupRef"]
}) {
  const [LeftZoneVisible, setLeftZoneVisible] = useState(true)
  const [RightZoneVisible, setRightZoneVisible] = useState(true)

  return (
    <ResizableZonesContext.Provider
      value={{
        LeftZoneVisible,
        setLeftZoneVisible,
        RightZoneVisible,
        setRightZoneVisible,
      }}
    >
      <ResizablePanelGroup orientation="horizontal" groupRef={groupRef}>
        {children}
      </ResizablePanelGroup>
    </ResizableZonesContext.Provider>
  )
}

export function CustomResizablePanelLeftZone({
  children,
  defaultSize = "50%",
  minSize = "25%",
}: {
  children: ReactNode
  defaultSize?: string | number
  minSize?: string | number
}) {
  const { LeftZoneVisible } = useResizableZones()

  return (
    <>
      {LeftZoneVisible && (
        <ResizablePanel defaultSize={defaultSize} minSize={minSize}>
          {children}
        </ResizablePanel>
      )}
    </>
  )
}

export function CustomResizablePanelRightZone({
  children,
  defaultSize = "50%",
  minSize = "25%",
}: {
  children: ReactNode
  defaultSize?: string | number
  minSize?: string | number
}) {
  const { RightZoneVisible } = useResizableZones()

  return (
    <>
      {RightZoneVisible && (
        <ResizablePanel defaultSize={defaultSize} minSize={minSize}>
          {children}
        </ResizablePanel>
      )}
    </>
  )
}

export function CustomResizablePanelHandle() {
  const { LeftZoneVisible, RightZoneVisible } = useResizableZones()
  return LeftZoneVisible && RightZoneVisible ? <ResizableHandle /> : null
}

export function CustomResizablePanelLeftZoneToggle() {
  const { t } = useTranslation()
  const { LeftZoneVisible, setLeftZoneVisible, RightZoneVisible } =
    useResizableZones()

  return (
    <>
      {RightZoneVisible && (
        <Button
          aria-label={LeftZoneVisible ? t('closeLeftZone', 'Close Left Zone') : t('openLeftZone', 'Open Left Zone')}
          onClick={() => setLeftZoneVisible(!LeftZoneVisible)}
        >
          {LeftZoneVisible ? <PanelLeftClose /> : <PanelLeftOpen />}
        </Button>
      )}
    </>
  )
}

export function CustomResizablePanelRightZoneToggle() {
  const { t } = useTranslation()
  const { LeftZoneVisible, setRightZoneVisible, RightZoneVisible } =
    useResizableZones()

  return (
    <>
      {LeftZoneVisible && (
        <Button
          aria-label={RightZoneVisible ? t('closeRightZone', 'Close Right Zone') : t('openRightZone', 'Open Right Zone')}
          onClick={() => setRightZoneVisible(!RightZoneVisible)}
        >
          {RightZoneVisible ? <PanelRightClose /> : <PanelRightOpen />}
        </Button>
      )}
    </>
  )
}
