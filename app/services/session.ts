import { eq } from "drizzle-orm"
import { auth } from "@/auth"
import { db } from "@/db"
import { users } from "@/db/schema"

// The username travels in the email field of the session (see auth.ts), so the
// full user row is read with it.
export const getCurrentUser = async () => {
  const session = await auth()

  if (!session?.user?.email) {
    return null
  }

  const user = await db.query.users.findFirst({
    where: eq(users.username, session.user.email),
  })

  return user ?? null
}
