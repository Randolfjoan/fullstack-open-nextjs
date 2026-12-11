import { promises as fs } from "node:fs"
import path from "node:path"

export type Blog = {
  id: number
  title: string
  author: string
  url: string
  likes: number
}

// The hardcoded list the application starts from.
const initialBlogs: Blog[] = [
  {
    id: 1,
    title: "React patterns",
    author: "Michael Chan",
    url: "https://reactpatterns.com",
    likes: 7,
  },
  {
    id: 2,
    title: "Go To Statement Considered Harmful",
    author: "Edsger W. Dijkstra",
    url: "http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html",
    likes: 5,
  },
  {
    id: 3,
    title: "Canonical string reduction",
    author: "Edsger W. Dijkstra",
    url: "http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html",
    likes: 12,
  },
  {
    id: 4,
    title: "TDD harms architecture",
    author: "Robert C. Martin",
    url: "http://blog.cleancoder.com/uncle-bob/2017/03/03/TDD-Harms-Architecture.html",
    likes: 0,
  },
  {
    id: 5,
    title: "Type wars",
    author: "Robert C. Martin",
    url: "http://blog.cleancoder.com/uncle-bob/2016/05/01/TypeWars.html",
    likes: 2,
  },
]

const copy = (blogs: Blog[]): Blog[] => blogs.map((blog) => ({ ...blog }))

// The blogs are kept in a file instead of in a module level array, so that a
// blog created by a Server Action is visible to the pages both in development
// and in production mode, and survives a restart of the server.
const dataFile = path.join(process.cwd(), "data", "blogs.json")

// A hosting platform runs the Server Components and the Server Actions in
// serverless functions whose file system is read only: the file cannot be
// created there. The blogs are then kept in the memory of the function
// instance, so the list works, but a blog created by a Server Action is only
// seen by the instance that handled it, and is lost when that instance is shut
// down. The database of the next exercise replaces both.
let memoryBlogs: Blog[] | undefined

const writeBlogs = async (blogs: Blog[]): Promise<void> => {
  if (memoryBlogs) {
    memoryBlogs = blogs
    return
  }
  try {
    await fs.mkdir(path.dirname(dataFile), { recursive: true })
    const temporary = `${dataFile}.tmp`
    await fs.writeFile(temporary, `${JSON.stringify(blogs, null, 2)}\n`, "utf-8")
    await fs.rename(temporary, dataFile)
  } catch {
    // The file system is not writable: keep the blogs in memory.
    memoryBlogs = blogs
  }
}

const readBlogs = async (): Promise<Blog[]> => {
  if (memoryBlogs) {
    return copy(memoryBlogs)
  }
  try {
    const blogs: unknown = JSON.parse(await fs.readFile(dataFile, "utf-8"))
    return Array.isArray(blogs) ? (blogs as Blog[]) : []
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error
    }
    // The file does not exist yet: start from the hardcoded list.
    await writeBlogs(initialBlogs)
    return copy(memoryBlogs ?? initialBlogs)
  }
}

// The writes are serialized so that two requests never interleave a read and
// a write of the same file.
let queue: Promise<void> = Promise.resolve()

const withLock = <T,>(operation: () => Promise<T>): Promise<T> => {
  const result = queue.then(operation)
  queue = result.then(
    () => undefined,
    () => undefined,
  )
  return result
}

export const getBlogs = async (): Promise<Blog[]> => {
  const blogs = await readBlogs()
  // The most liked blog first.
  return blogs.sort((a, b) => b.likes - a.likes || a.id - b.id)
}

export const getBlogById = async (id: number): Promise<Blog | undefined> => {
  const blogs = await readBlogs()
  return blogs.find((blog) => blog.id === id)
}

export const addBlog = (
  title: string,
  author: string,
  url: string,
): Promise<Blog> =>
  withLock(async () => {
    const blogs = await readBlogs()
    const blog: Blog = {
      id: blogs.reduce((max, current) => Math.max(max, current.id), 0) + 1,
      title,
      author,
      url,
      likes: 0,
    }
    await writeBlogs([...blogs, blog])
    return blog
  })

export const incrementLikes = (id: number): Promise<Blog | undefined> =>
  withLock(async () => {
    const blogs = await readBlogs()
    const blog = blogs.find((current) => current.id === id)
    if (!blog) {
      return undefined
    }
    const updated: Blog = { ...blog, likes: blog.likes + 1 }
    await writeBlogs(blogs.map((current) => (current.id === id ? updated : current)))
    return updated
  })
