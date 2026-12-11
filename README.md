# Full Stack Open: Next.js — blogs app

The exercises of [Full Stack Open: Next.js](https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-nextjs):
a blogs application built with Next.js (App Router, React Server Components and
Server Actions), PostgreSQL through Drizzle ORM, NextAuth.js and Tailwind CSS.

## What is inside

| Exercise | What it delivers |
|---|---|
| 1. Blog list | The navigation bar and the route `/blogs`, that renders the list of blogs (`id`, `title`, `author`, `url`, `likes`) |
| 2. New blog | The route `/blogs/new` with a form (title, author, url) and the Server Action `createBlog` |
| 3. Blog page | The dynamic route `/blogs/[id]`, that shows the title, the author, the url and the likes of one blog |
| 4. Like button | The Server Action `likeBlog`, called from a form with the blog id in a hidden field, that increments the likes by one |
| 5. Rendered in order | The list at `/blogs` is sorted by likes, the most liked blog first |
| 6. Search | A form that filters the blogs by title with the URL search parameter `filter` (`/blogs?filter=next`), so the filtered view can be bookmarked and shared |
| 7. Deploy to Vercel | The application is deployed to Vercel, connected to the GitHub repository |
| 8. DrizzleORM and a database | The blogs are stored in a PostgreSQL database (Neon, through the Vercel integration) instead of an in-memory list: `db/schema.ts`, `db/index.ts`, `drizzle.config.ts`, the migrations in `drizzle/` and the service functions that use the database |
| 9. Users | The `users` table (`id`, `username`, `name`) and the foreign key `userId` of the `blogs` table, with their migrations; the page `/users` that lists the users, linked from the navigation bar |
| 10. User page | The page `/users/[username]` with the name of the user and the blogs they have added, read with a single Drizzle query: the relations of `db/schema.ts` and the `with` option of `db.query.users.findFirst` |
| 11. Login | NextAuth.js with the Credentials provider and bcryptjs: the `passwordHash` column, `auth.ts`, the catch-all route `app/api/auth/[...nextauth]/route.ts`, the session provider, the client navigation bar and the page `/login` |
| 12. Registration | The page `/register` and the Server Action `registerUser`, that hashes the password, inserts the user and redirects to `/login`; the link in the navigation bar |
| 13. Validations in blog creation | `createBlog` validates the form with `useActionState`: title, author and url are required and at least 5 characters long |
| 14. Blog creation form on error | The values typed are returned with the errors and set back with `defaultValue`, so nothing has to be retyped |
| 15. Validations in user registration | `registerUser` validates that the username and the password are at least 4 characters long, that `passwordConfirm` matches the password and that the username is free |
| 16. Styled notification with context | `app/components/NotificationContext.tsx` and `app/components/Notification.tsx`, styled with Tailwind CSS and used after a login and after the creation of a blog |
| 17. More styling | The navigation bar, the blog list, the blog page and the creation form are styled with Tailwind CSS |
| 18. My page with API token access | The page `/me` (only for logged in users) and the `token` column of the `users` table; the Server Action `generateToken` stores `crypto.randomUUID()` and revalidates the page |
| 19. My page with API token access | The API route `app/api/me/route.ts`, that returns the user as JSON when the `Authorization: Bearer <token>` header matches a user, and 401 otherwise |
| 20. Reading list | The `reading_list` table (`id`, `userId`, `blogId`, `read`); every blog a user adds goes to their reading list, the blogs of the other users have an "add to reading list" button, and the list is shown in `/me` |
| 21. Better reading list | The reading list is grouped into unread and read, with a "mark as read" button next to every unread blog |
| 22. Static homepage from markdown | The homepage `/` renders `content/homepage.mdx` through `@next/mdx`, with the styles of the `.markdown` container in `app/globals.css` |
| 23. Finishing touches | `DELETE /api/testing/reset` empties every table and `POST /api/testing/users` creates a user; both answer 403 in production |
| 24. The final check | The end to end tests of the course (`tests/`, `playwright.config.ts` and `.github/workflows/playwright.yml`) run in GitHub Actions on every push |
| 25. Your GitHub repository | This repository is the submission |

```
app/
  actions/blogs.ts       createBlog (with the validation) and likeBlog
  actions/users.ts       registerUser (with the validation) and generateToken
  actions/readingList.ts addToReadingListAction and markAsReadAction
  services/blogs.ts      the reading and writing of the blogs in the database
  services/users.ts      the reading of the users, of a user with their blogs and by token
  services/session.ts    getCurrentUser, the session read on the server
  services/readingList.ts the reading list of a user
  components/            NavBar, NavLink, SessionProvider, Notification and its context
  blogs/page.tsx         the list, the order and the search
  blogs/new/page.tsx     the form of a new blog, with useActionState
  blogs/[id]/page.tsx    the page of one blog, the like and the reading list button
  users/page.tsx         the list of the users
  users/[username]/page.tsx  the page of one user and their blogs
  login/page.tsx         the login form
  register/page.tsx      the registration form
  me/page.tsx            the personal page: profile, API token and reading list
  api/auth/[...nextauth]/route.ts  the NextAuth endpoints
  api/me/route.ts        the API of the personal token
  api/testing/           the endpoints used by the tests
  page.tsx               the homepage written in MDX
  layout.tsx             the providers, the navigation bar and the notification
auth.ts                  the NextAuth configuration
content/homepage.mdx     the content of the homepage
db/
  schema.ts              the users, blogs and reading_list tables and their relations
  index.ts               the database connection
  seed.mjs               resets the users, the blogs and the reading list to the hardcoded list
drizzle/                 the generated SQL migrations
drizzle.config.ts        the configuration of Drizzle Kit
tests/                   the end to end tests of the course
playwright.config.ts     the configuration of the tests of the course
verify.mjs               the local verification of the delivery
```

## How to run it

The application needs a PostgreSQL database and a secret to sign the session
tokens. Both are read from the environment variables `DATABASE_URL` and
`AUTH_SECRET`, which are loaded from `.env.local` during development:

```bash
npm install
# create .env.local with DATABASE_URL="postgresql://..." and AUTH_SECRET="..."
npx drizzle-kit migrate   # creates the tables of db/schema.ts
node db/seed.mjs          # optional: resets the users, the blogs and the reading list
npm run dev               # http://localhost:3000/blogs
```

```bash
npm run build
npm start                 # the production mode
```

`.env.local` is in `.gitignore`: the credentials are never committed. On Vercel
`DATABASE_URL` is set by the Neon integration of the project, and `AUTH_SECRET`
and `AUTH_URL` are set in the environment variables of the project.

## How it is verified

`npm run verify` runs the lint and the production build.

`npm run test:e2e` runs the end to end tests of the course with Playwright. They
empty the database they are pointed at, so they are not part of `verify`:

- locally they use the database of `.env.local` (the `CI` variable is not set);
- in GitHub Actions the workflow writes `.env.test` from the repository secrets
  `DATABASE_URL`, `NEXTAUTH_SECRET` and `NEXTAUTH_URL`, pushes the schema with
  `npx drizzle-kit push` and runs the tests.

## Notes and limits

- The pages that read the database are rendered at request time
  (`dynamic = "force-dynamic"`), so the list is never served from a build time
  snapshot.
- The url of a blog is rendered as a link only when it starts with `http://` or
  `https://`; any other value is shown as text.
- `node db/seed.mjs` replaces every blog of the database by the five blogs of
  the hardcoded list, and every user by the user the blogs belong to
  (`randolf`, Randolf Joan). The database of `.env.local` is the same database
  the deployed application uses, so running it changes what the deployed
  application shows.
- The username travels in the `email` field of the session, because NextAuth
  has no built-in username field: `session.user.email` is the username.
- The tests of the course use the port 3000 and the labels, the `data-testid`
  attributes and the routes that the application provides.

## Who did what

- **Randolf Joan** - owner: takes the decisions, reviews the delivery and
  submits the exercises to the course.
- **ATLAS** - AI engineer: reads the literal statement of each exercise,
  implements it, writes the tests that prove it and verifies the result by
  running it.

## License and credits

Course material: Full Stack Open, University of Helsinki (Creative Commons
licensed). The solution code in this repository is original work.
