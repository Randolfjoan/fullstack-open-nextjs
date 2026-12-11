import type { Metadata } from "next"
import "./globals.css"
import NavBar from "./components/NavBar"
import Notification from "./components/Notification"
import { NotificationProvider } from "./components/NotificationContext"
import AuthSessionProvider from "./components/SessionProvider"

export const metadata: Metadata = {
  title: "Blogs",
  description: "Full Stack Open: Next.js - exercises",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground">
        <AuthSessionProvider>
          <NotificationProvider>
            <NavBar />
            <Notification />
            <main className="max-w-2xl mx-auto p-6">{children}</main>
          </NotificationProvider>
        </AuthSessionProvider>
      </body>
    </html>
  )
}
