import { asc, desc, eq, sql } from "drizzle-orm"
import { db } from "../../db"
import { blogs } from "../../db/schema"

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
  // The application does not have a login yet, so the blog is assigned to a
  // random user of the database.
  const user = await db.query.users.findFirst({
    orderBy: sql`RANDOM()`,
  })

  if (!user) {
    throw new Error("there are no users in the database")
  }

  const [blog] = await db
    .insert(blogs)
    .values({ title, author, url, userId: user.id })
    .returning()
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
