"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import bcrypt from "bcryptjs"
import { eq } from "drizzle-orm"
import { db } from "@/db"
import { users } from "@/db/schema"
import { getCurrentUser } from "../services/session"

export type RegisterFormState = {
  errors: {
    username?: string
    name?: string
    password?: string
    passwordConfirm?: string
  }
  values: { username: string; name: string }
}

const MIN_LENGTH = 4

const text = (formData: FormData, name: string): string =>
  String(formData.get(name) ?? "").trim()

export const registerUser = async (
  prevState: RegisterFormState,
  formData: FormData,
): Promise<RegisterFormState> => {
  const username = text(formData, "username")
  const name = text(formData, "name")
  const password = String(formData.get("password") ?? "")
  const passwordConfirm = String(formData.get("passwordConfirm") ?? "")

  const errors: RegisterFormState["errors"] = {}

  if (username.length < MIN_LENGTH) {
    errors.username = `Username must be at least ${MIN_LENGTH} characters long`
  }
  if (!name) {
    errors.name = "Name is required"
  }
  if (password.length < MIN_LENGTH) {
    errors.password = `Password must be at least ${MIN_LENGTH} characters long`
  }
  if (password !== passwordConfirm) {
    errors.passwordConfirm = "Passwords do not match"
  }

  if (Object.keys(errors).length === 0) {
    const existing = await db.query.users.findFirst({
      where: eq(users.username, username),
    })

    if (existing) {
      errors.username = "Username is already taken"
    }
  }

  if (Object.keys(errors).length > 0) {
    return { errors, values: { username, name } }
  }

  const passwordHash = await bcrypt.hash(password, 10)
  await db.insert(users).values({ username, name, passwordHash })

  redirect("/login")
}

export const generateToken = async () => {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  await db
    .update(users)
    .set({ token: crypto.randomUUID() })
    .where(eq(users.id, user.id))

  revalidatePath("/me")
}
