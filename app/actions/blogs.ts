"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { addBlog, incrementLikes } from "../services/blogs"

const field = (formData: FormData, name: string): string =>
  String(formData.get(name) ?? "").trim()

export const createBlog = async (formData: FormData) => {
  const title = field(formData, "title")
  const author = field(formData, "author")
  const url = field(formData, "url")

  if (!title || !author || !url) {
    throw new Error("title, author and url are required")
  }

  await addBlog(title, author, url)

  revalidatePath("/blogs")
  redirect("/blogs")
}

export const likeBlog = async (formData: FormData) => {
  const id = Number(formData.get("id"))

  if (!Number.isInteger(id)) {
    throw new Error("invalid blog id")
  }

  await incrementLikes(id)

  revalidatePath(`/blogs/${id}`)
  revalidatePath("/blogs")
}
