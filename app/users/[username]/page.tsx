import Link from "next/link"
import { notFound } from "next/navigation"
import { getUserWithBlogs } from "../../services/users"

// The user is read from the database on every request, so the page is rendered
// at request time and never from a build time snapshot.
export const dynamic = "force-dynamic"

const UserPage = async ({
  params,
}: {
  params: Promise<{ username: string }>
}) => {
  const { username } = await params
  const user = await getUserWithBlogs(username)

  if (!user) {
    notFound()
  }

  return (
    <section>
      <h2 className="text-2xl font-bold mb-2">{user.name}</h2>
      <p className="mb-4">Username: {user.username}</p>
      <h3 className="text-xl font-bold mb-2">Blogs</h3>

      {user.blogs.length === 0 ? (
        <p>No blogs to show.</p>
      ) : (
        <ul className="space-y-2">
          {user.blogs.map((blog) => (
            <li key={blog.id} className="border rounded p-3 hover:bg-gray-50">
              <Link
                href={`/blogs/${blog.id}`}
                className="text-blue-600 hover:underline"
              >
                {blog.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default UserPage
