import { asc, desc, eq, sql } from "drizzle-orm"
import { db } from "@/db"
import { blogs, readingList } from "@/db/schema"
import { getCurrentUser } from "./session"

export type Blog = typeof blogs.$inferSelect

// The most liked blog first.
export const getBlogs = async (): Promise<Blog[]> =>
  db.query.blogs.findMany({ orderBy: [desc(blogs.likes), asc(blogs.id)] })

export const getBlogById = async (id: number): Promise<Blog | undefined> =>
  db.query.blogs.findFirst({ where: eq(blogs.id, id) })

export const addBlog = async (
  title: string,
  author: string,
  url: string,
): Promise<Blog> => {
  const user = await getCurrentUser()

  if (!user) {
    throw new Error("Not logged in")
  }

  const [blog] = await db
    .insert(blogs)
    .values({ title, author, url, userId: user.id })
    .returning()

  // Every blog the user adds goes to their own reading list by default.
  await db.insert(readingList).values({ userId: user.id, blogId: blog.id })

  return blog
}

export const incrementLikes = async (id: number): Promise<Blog | undefined> => {
  const [blog] = await db
    .update(blogs)
    .set({ likes: sql`${blogs.likes} + 1` })
    .where(eq(blogs.id, id))
    .returning()
  return blog
}
