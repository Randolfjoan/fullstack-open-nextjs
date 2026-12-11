import Link from "next/link"
import { getBlogs } from "../services/blogs"

// The list is read from a file on every request, so the page is rendered at
// request time and never from a build time snapshot.
export const dynamic = "force-dynamic"

const Blogs = async ({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string | string[] }>
}) => {
  const { filter } = await searchParams
  const term = (Array.isArray(filter) ? filter[0] : (filter ?? "")).trim()

  const allBlogs = await getBlogs()
  const blogs = term
    ? allBlogs.filter((blog) =>
        blog.title.toLowerCase().includes(term.toLowerCase()),
      )
    : allBlogs

  return (
    <section>
      <h2>Blogs</h2>

      <form method="get" action="/blogs">
        <label htmlFor="filter">Filter by title</label>
        <input id="filter" type="text" name="filter" defaultValue={term} />
        <button type="submit">Search</button>
        {term && (
          <>
            {" "}
            <Link href="/blogs">Clear</Link>
          </>
        )}
      </form>

      {blogs.length === 0 ? (
        <p>No blogs to show.</p>
      ) : (
        <ul>
          {blogs.map((blog) => (
            <li key={blog.id}>
              <Link href={`/blogs/${blog.id}`}>{blog.title}</Link>{" "}
              <span className="meta">
                {blog.author} · {blog.likes} {blog.likes === 1 ? "like" : "likes"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Blogs
