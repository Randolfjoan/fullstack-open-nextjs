import { NextRequest, NextResponse } from "next/server"
import { getUserByToken } from "@/app/services/users"

// The route only accepts requests authenticated with the personal API token of
// the user, sent in the Authorization header.
export const GET = async (req: NextRequest) => {
  const authorization = req.headers.get("authorization")

  if (!authorization?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const token = authorization.slice("Bearer ".length).trim()

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const user = await getUserByToken(token)

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.json({
    id: user.id,
    username: user.username,
    name: user.name,
  })
}
