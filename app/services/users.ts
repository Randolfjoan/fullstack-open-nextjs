import { eq } from "drizzle-orm"
import { db } from "@/db"
import { users } from "@/db/schema"

export const getUsers = async () => db.query.users.findMany()

// The user and their blogs are read with a single query: the relation
// defined in db/schema.ts makes Drizzle join the two tables.
export const getUserWithBlogs = async (username: string) =>
  db.query.users.findFirst({
    where: eq(users.username, username),
    with: { blogs: true },
  })

export const getUserByToken = async (token: string) =>
  db.query.users.findFirst({ where: eq(users.token, token) })
