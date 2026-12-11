import { and, eq } from "drizzle-orm"
import { db } from "@/db"
import { readingList } from "@/db/schema"

export type ReadingListEntry = typeof readingList.$inferSelect

export const getReadingList = async (userId: number) =>
  db.query.readingList.findMany({
    where: eq(readingList.userId, userId),
    with: { blog: true },
    orderBy: (entry) => entry.id,
  })

export const getReadingListEntry = async (userId: number, blogId: number) =>
  db.query.readingList.findFirst({
    where: and(
      eq(readingList.userId, userId),
      eq(readingList.blogId, blogId),
    ),
  })

export const addToReadingList = async (userId: number, blogId: number) => {
  const existing = await getReadingListEntry(userId, blogId)

  if (existing) {
    return existing
  }

  const [entry] = await db
    .insert(readingList)
    .values({ userId, blogId })
    .returning()

  return entry
}

export const markAsRead = async (id: number, userId: number) => {
  const [entry] = await db
    .update(readingList)
    .set({ read: true })
    .where(and(eq(readingList.id, id), eq(readingList.userId, userId)))
    .returning()

  return entry
}
