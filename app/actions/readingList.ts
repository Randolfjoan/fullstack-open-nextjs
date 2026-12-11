"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getCurrentUser } from "../services/session"
import { addToReadingList, markAsRead } from "../services/readingList"

export const addToReadingListAction = async (formData: FormData) => {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  const blogId = Number(formData.get("blogId"))

  if (!Number.isInteger(blogId)) {
    throw new Error("invalid blog id")
  }

  await addToReadingList(user.id, blogId)

  revalidatePath(`/blogs/${blogId}`)
  revalidatePath("/me")
}

export const markAsReadAction = async (formData: FormData) => {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  const id = Number(formData.get("id"))

  if (!Number.isInteger(id)) {
    throw new Error("invalid reading list id")
  }

  // The update only matches an entry of the current user, so a foreign id is
  // silently ignored.
  await markAsRead(id, user.id)

  revalidatePath("/me")
}
