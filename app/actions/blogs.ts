"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { addBlog, incrementLikes } from "../services/blogs"

export type BlogFormState = {
  errors: { title?: string; author?: string; url?: string }
  values: { title: string; author: string; url: string }
  success: boolean
}

const MIN_LENGTH = 5

const field = (formData: FormData, name: string): string =>
  String(formData.get(name) ?? "").trim()

export const createBlog = async (
  prevState: BlogFormState,
  formData: FormData,
): Promise<BlogFormState> => {
  const session = await auth()

  if (!session) {
    redirect("/login")
  }

  const title = field(formData, "title")
  const author = field(formData, "author")
  const url = field(formData, "url")

  const errors: BlogFormState["errors"] = {}

  if (title.length < MIN_LENGTH) {
    errors.title = `Title must be at least ${MIN_LENGTH} characters long`
  }
  if (author.length < MIN_LENGTH) {
    errors.author = `Author must be at least ${MIN_LENGTH} characters long`
  }
  if (url.length < MIN_LENGTH) {
    errors.url = `URL must be at least ${MIN_LENGTH} characters long`
  }

  // The values are returned so that the form can show what the user typed.
  if (Object.keys(errors).length > 0) {
    return { errors, values: { title, author, url }, success: false }
  }

  await addBlog(title, author, url)

  revalidatePath("/blogs")
  return {
    errors: {},
    values: { title: "", author: "", url: "" },
    success: true,
  }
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
