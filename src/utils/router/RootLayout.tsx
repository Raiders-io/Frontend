import { FooterComponent } from "@/components/FooterComponent"
import TopNavBar from "@/components/TopNavBar"
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom"
import { Toaster } from "sonner"
import { PATHS } from "@/utils/router/paths"
import { useChatSocket } from "@/utils/hooks/use_chat"

export default function RootLayout() {
  const { pathname } = useLocation()
  const hideFooter = pathname === PATHS.chat
  useChatSocket()

  return (
    <div >
      <TopNavBar />
      <Toaster
        visibleToasts={5}
        position="bottom-right"
        expand={false}
        closeButton={true}
      />
      <Outlet />
      {!hideFooter && <FooterComponent />}
      <ScrollRestoration />
    </div>
  )
}
