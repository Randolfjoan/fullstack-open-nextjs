import { NextResponse } from "next/server"
import { db } from "@/db"
import { blogs, readingList, users } from "@/db/schema"

// Deletes all the data of every table. The endpoint is only meant for the
// tests, so it does not work in production.
export const DELETE = async () => {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "This endpoint is not available in production" },
      { status: 403 },
    )
  }

  // The reading list references the blogs and the users, so it goes first.
  await db.delete(readingList)
  await db.delete(blogs)
  await db.delete(users)

  return NextResponse.json({ success: true })
}
