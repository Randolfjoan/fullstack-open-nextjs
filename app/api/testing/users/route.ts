import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { db } from "@/db"
import { users } from "@/db/schema"

// Creates a user directly in the database, with the password hashed. The
// endpoint is only meant for the tests, so it does not work in production.
export const POST = async (req: NextRequest) => {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "This endpoint is not available in production" },
      { status: 403 },
    )
  }

  const body = await req.json()
  const { username, name, password } = body ?? {}

  if (!username || !name || !password) {
    return NextResponse.json(
      { error: "username, name and password are required" },
      { status: 400 },
    )
  }

  const passwordHash = await bcrypt.hash(String(password), 10)

  const [user] = await db
    .insert(users)
    .values({
      username: String(username),
      name: String(name),
      passwordHash,
    })
    .returning()

  return NextResponse.json(
    { id: user.id, username: user.username, name: user.name },
    { status: 201 },
  )
}
