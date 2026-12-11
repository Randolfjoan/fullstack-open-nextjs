import type { Metadata } from "next"
import Link from "next/link"
import "./globals.css"

export const metadata: Metadata = {
  title: "Blogs",
  description: "Full Stack Open: Next.js - exercises",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <nav className="container nav">
            <Link href="/">home</Link>
            <Link href="/blogs">blogs</Link>
            <Link href="/blogs/new">create new</Link>
            <Link href="/users">users</Link>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  )
}
