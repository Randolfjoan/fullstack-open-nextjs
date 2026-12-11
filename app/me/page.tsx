import Link from "next/link"
import { redirect } from "next/navigation"
import { markAsReadAction } from "../actions/readingList"
import { generateToken } from "../actions/users"
import { getReadingList } from "../services/readingList"
import { getCurrentUser } from "../services/session"

// The page reads the session and the database on every request.
export const dynamic = "force-dynamic"

const MePage = async () => {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  const entries = await getReadingList(user.id)
  const unread = entries.filter((entry) => !entry.read)
  const read = entries.filter((entry) => entry.read)

  return (
    <div className="space-y-8">
      <section data-testid="user-profile" className="border rounded p-4">
        <h2 className="text-2xl font-bold mb-2">My page</h2>
        <p>
          Name: <span data-testid="user-name">{user.name}</span>
        </p>
        <p>
          Username: <span data-testid="user-username">{user.username}</span>
        </p>
      </section>

      <section data-testid="api-token-section" className="border rounded p-4">
        <h3 className="text-xl font-bold mb-2">API token</h3>
        {user.token ? (
          <div data-testid="token-display" className="mb-4">
            <code
              data-testid="api-token"
              className="block break-all bg-gray-100 rounded px-3 py-2"
            >
              {user.token}
            </code>
          </div>
        ) : (
          <p data-testid="no-token-message" className="mb-4">
            No token has been generated yet.
          </p>
        )}
        <form action={generateToken}>
          <button
            type="submit"
            data-testid="generate-token-button"
            className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            {user.token ? "Generate a new token" : "Generate token"}
          </button>
        </form>
      </section>

      <section data-testid="reading-list-section" className="border rounded p-4">
        <h3 className="text-xl font-bold mb-2">Reading list</h3>
        {entries.length === 0 ? (
          <p data-testid="empty-reading-list">Your reading list is empty.</p>
        ) : (
          <div className="space-y-6">
            <div data-testid="unread-section">
              <h4 className="font-semibold mb-2">Unread</h4>
              {unread.length === 0 ? (
                <p data-testid="no-unread-blogs">No unread blogs.</p>
              ) : (
                <ul className="space-y-2">
                  {unread.map((entry) => (
                    <li
                      key={entry.id}
                      className="border rounded p-3 flex items-center gap-2"
                    >
                      <Link
                        href={`/blogs/${entry.blog.id}`}
                        className="text-blue-600 hover:underline"
                      >
                        {entry.blog.title}
                      </Link>
                      <form action={markAsReadAction} className="ml-auto">
                        <input type="hidden" name="id" value={entry.id} />
                        <button
                          type="submit"
                          data-testid={`mark-read-${entry.id}`}
                          className="px-3 py-1 bg-gray-800 text-white rounded hover:bg-gray-700 transition-colors text-sm"
                        >
                          mark as read
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div data-testid="read-section">
              <h4 className="font-semibold mb-2">Read</h4>
              {read.length === 0 ? (
                <p>No read blogs.</p>
              ) : (
                <ul className="space-y-2">
                  {read.map((entry) => (
                    <li key={entry.id} className="border rounded p-3">
                      <Link
                        href={`/blogs/${entry.blog.id}`}
                        className="text-blue-600 hover:underline"
                      >
                        {entry.blog.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default MePage
