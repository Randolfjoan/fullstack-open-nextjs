import { notFound } from "next/navigation"
import { likeBlog } from "../../actions/blogs"
import { addToReadingListAction } from "../../actions/readingList"
import { getBlogById } from "../../services/blogs"
import { getReadingListEntry } from "../../services/readingList"
import { getCurrentUser } from "../../services/session"

// The blog is read from the database on every request, so the page is rendered
// at request time and never from a build time snapshot.
export const dynamic = "force-dynamic"

// Only http and https links are rendered as links, so that a blog url can
// never become a script.
const isHttpUrl = (value: string): boolean => /^https?:\/\//i.test(value)

const BlogPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params
  const blog = await getBlogById(Number(id))

  if (!blog) {
    notFound()
  }

  const user = await getCurrentUser()
  const entry = user ? await getReadingListEntry(user.id, blog.id) : undefined

  // The blogs of the user are already in their reading list, and a blog that
  // was added there does not need the button either.
  const canAddToReadingList = user !== null && blog.userId !== user.id && !entry

  return (
    <section data-testid="blog-detail" className="max-w-2xl">
      <h2 data-testid="blog-title" className="text-2xl font-bold mb-4">
        {blog.title}
      </h2>
      <dl className="grid grid-cols-[max-content_1fr] gap-2 mb-6">
        <dt className="font-semibold">Author</dt>
        <dd data-testid="blog-author">{blog.author}</dd>
        <dt className="font-semibold">URL</dt>
        <dd className="break-all">
          {isHttpUrl(blog.url) ? (
            <a href={blog.url} className="text-blue-600 hover:underline">
              {blog.url}
            </a>
          ) : (
            blog.url
          )}
        </dd>
        <dt className="font-semibold">Likes</dt>
        <dd data-testid="likes">{blog.likes}</dd>
      </dl>
      <div className="flex items-center gap-2">
        <form action={likeBlog}>
          <input type="hidden" name="id" value={blog.id} />
          <button
            type="submit"
            className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Like
          </button>
        </form>
        {canAddToReadingList && (
          <form action={addToReadingListAction}>
            <input type="hidden" name="blogId" value={blog.id} />
            <button
              type="submit"
              data-testid="add-to-reading-list-button"
              className="px-3 py-2 bg-gray-800 text-white rounded hover:bg-gray-700 transition-colors"
            >
              add to reading list
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

export default BlogPage
