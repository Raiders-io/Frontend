import { FooterComponent } from "@/components/FooterComponent"
import TopNavBar from "@/components/TopNavBar"
import { Outlet } from "react-router-dom"
import { Toaster } from "sonner"
import { useChatSocket } from "@/utils/hooks/use_chat"

export default function RootLayout() {
  useChatSocket()

  return (
    <div>
      <TopNavBar />
      <Toaster
        visibleToasts={5}
        position="bottom-right"
        expand={false}
        closeButton={true}
      />
      <main>
        <Outlet /> {/* Child routes render here */}
      </main>
      <FooterComponent />
    </div>
  )
}
