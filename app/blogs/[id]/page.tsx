import { notFound } from "next/navigation"
import { likeBlog } from "../../actions/blogs"
import { getBlogById } from "../../services/blogs"

// The blog is read from a file on every request, so the page is rendered at
// request time and never from a build time snapshot.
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

  return (
    <section>
      <h2>{blog.title}</h2>
      <dl>
        <dt>Author</dt>
        <dd>{blog.author}</dd>
        <dt>URL</dt>
        <dd>
          {isHttpUrl(blog.url) ? <a href={blog.url}>{blog.url}</a> : blog.url}
        </dd>
        <dt>Likes</dt>
        <dd data-testid="likes">{blog.likes}</dd>
      </dl>
      <form action={likeBlog}>
        <input type="hidden" name="id" value={blog.id} />
        <button type="submit">Like</button>
      </form>
    </section>
  )
}

export default BlogPage
