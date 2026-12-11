import Link from "next/link"
import { getBlogs } from "../services/blogs"

// The blogs are read from the database on every request, so the page is
// rendered at request time and never from a build time snapshot.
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
      <h2 className="text-2xl font-bold mb-4">Blogs</h2>

      <form method="get" action="/blogs" className="mb-4 flex items-center gap-2">
        <label htmlFor="filter" className="font-semibold">
          Filter by title
        </label>
        <input
          id="filter"
          type="text"
          name="filter"
          defaultValue={term}
          data-testid="filter-input"
          className="border rounded px-3 py-2"
        />
        <button
          type="submit"
          data-testid="search-button"
          className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          Search
        </button>
        {term && (
          <Link href="/blogs" className="text-blue-600 hover:underline">
            Clear
          </Link>
        )}
      </form>

      {blogs.length === 0 ? (
        <p>No blogs to show.</p>
      ) : (
        <ul data-testid="blogs-list" className="space-y-2">
          {blogs.map((blog) => (
            <li key={blog.id} className="border rounded p-3 hover:bg-gray-50">
              <Link
                href={`/blogs/${blog.id}`}
                className="text-blue-600 hover:underline"
              >
                {blog.title}
              </Link>{" "}
              <span className="text-gray-600">
                {blog.author} · {blog.likes}{" "}
                {blog.likes === 1 ? "like" : "likes"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Blogs
