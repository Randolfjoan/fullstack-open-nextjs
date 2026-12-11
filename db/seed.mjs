// Resets the users, the blogs and the reading list of the database to the
// hardcoded list of chapter 2, so that a manual check always starts from the
// same state.
//
//   node db/seed.mjs [password]
//
// The database is the one of .env.local (or .env.test when NODE_ENV is test):
// running this script replaces every blog by the list, and every user by the
// user the blogs belong to. When a password is given, it becomes the password
// of that user, so that the login can be tried with it.

import * as dotenv from "dotenv"
import bcrypt from "bcryptjs"
import postgres from "postgres"

dotenv.config({
  path: process.env.NODE_ENV === "test" ? ".env.test" : ".env.local",
})

const initialBlogs = [
  {
    title: "React patterns",
    author: "Michael Chan",
    url: "https://reactpatterns.com",
    likes: 7,
  },
  {
    title: "Go To Statement Considered Harmful",
    author: "Edsger W. Dijkstra",
    url: "http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html",
    likes: 5,
  },
  {
    title: "Canonical string reduction",
    author: "Edsger W. Dijkstra",
    url: "http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html",
    likes: 12,
  },
  {
    title: "TDD harms architecture",
    author: "Robert C. Martin",
    url: "http://blog.cleancoder.com/uncle-bob/2017/03/03/TDD-Harms-Architecture.html",
    likes: 0,
  },
  {
    title: "Type wars",
    author: "Robert C. Martin",
    url: "http://blog.cleancoder.com/uncle-bob/2016/05/01/TypeWars.html",
    likes: 2,
  },
]

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set: add it to .env.local")
  process.exit(1)
}

const password = process.argv[2]
const passwordHash = password ? await bcrypt.hash(password, 10) : ""

const initialUser = {
  username: "randolf",
  name: "Randolf Joan",
  password_hash: passwordHash,
}

const sql = postgres(process.env.DATABASE_URL, { max: 1 })

try {
  await sql`TRUNCATE TABLE reading_list, blogs, users RESTART IDENTITY CASCADE`
  await sql`INSERT INTO users ${sql(initialUser)}`
  await sql`INSERT INTO blogs ${sql(initialBlogs.map((blog) => ({ ...blog, user_id: 1 })))}`
  await sql`INSERT INTO reading_list ${sql(
    initialBlogs.map((_, index) => ({ user_id: 1, blog_id: index + 1, read: false })),
  )}`
  const [{ count }] = await sql`SELECT count(*)::int AS count FROM blogs`
  const [{ users }] = await sql`SELECT count(*)::int AS users FROM users`
  console.log(`the blogs table has ${count} blogs and the users table has ${users} user`)
} finally {
  await sql.end()
}
