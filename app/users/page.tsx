import Link from "next/link"
import { getUsers } from "../services/users"

// The users are read from the database on every request, so the page is
// rendered at request time and never from a build time snapshot.
export const dynamic = "force-dynamic"

const Users = async () => {
  const users = await getUsers()

  return (
    <section>
      <h2>Users</h2>

      {users.length === 0 ? (
        <p>No users to show.</p>
      ) : (
        <ul>
          {users.map((user) => (
            <li key={user.id}>
              <Link href={`/users/${encodeURIComponent(user.username)}`}>
                {user.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Users
