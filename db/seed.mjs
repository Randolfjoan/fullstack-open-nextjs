// Resets the users and the blogs of the database to the hardcoded list of
// chapter 2, so that the end to end tests always start from the same state.
//
//   node db/seed.mjs
//
// The database is the one of .env.local, the same database the deployed
// application uses: running this script replaces every blog by the list, and
// every user by the user the blogs belong to.

import * as dotenv from "dotenv"
import postgres from "postgres"

dotenv.config({ path: ".env.local" })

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

const initialUser = { username: "randolf", name: "Randolf Joan" }

const sql = postgres(process.env.DATABASE_URL, { max: 1 })

try {
  await sql`TRUNCATE TABLE blogs, users RESTART IDENTITY CASCADE`
  await sql`INSERT INTO users ${sql(initialUser)}`
  await sql`INSERT INTO blogs ${sql(initialBlogs.map((blog) => ({ ...blog, user_id: 1 })))}`
  const [{ count }] = await sql`SELECT count(*)::int AS count FROM blogs`
  const [{ users }] = await sql`SELECT count(*)::int AS users FROM users`
  console.log(`the blogs table has ${count} blogs and the users table has ${users} user`)
} finally {
  await sql.end()
}
