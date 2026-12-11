# Full Stack Open: Next.js — blogs app

The exercises of [Full Stack Open: Next.js](https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-nextjs):
a blogs application built with Next.js (App Router, React Server Components and
Server Actions) and PostgreSQL through Drizzle ORM.

## What is inside

| Exercise | What it delivers |
|---|---|
| 1. Blog list | The navigation bar and the route `/blogs`, that renders the list of blogs (`id`, `title`, `author`, `url`, `likes`) |
| 2. New blog | The route `/blogs/new` with a form (title, author, url) and the Server Action `createBlog`, that adds the blog and redirects back to `/blogs` |
| 3. Blog page | The dynamic route `/blogs/[id]`, that shows the title, the author, the url and the likes of one blog |
| 4. Like button | The Server Action `likeBlog`, called from a form with the blog id in a hidden field, that increments the likes by one |
| 5. Rendered in order | The list at `/blogs` is sorted by likes, the most liked blog first |
| 6. Search | A form that filters the blogs by title with the URL search parameter `filter` (`/blogs?filter=next`), so the filtered view can be bookmarked and shared |
| 7. Deploy to Vercel | The application is deployed to Vercel, connected to the GitHub repository |
| 8. DrizzleORM and a database | The blogs are stored in a PostgreSQL database (Neon, through the Vercel integration) instead of an in-memory list: `db/schema.ts`, `db/index.ts`, `drizzle.config.ts`, the migration in `drizzle/` and the service functions that use the database |

```
app/
  actions/blogs.ts       the Server Actions createBlog and likeBlog
  services/blogs.ts      the reading and writing of the blogs in the database
  blogs/page.tsx         the list, the order and the search
  blogs/new/page.tsx     the form of a new blog
  blogs/[id]/page.tsx    the page of one blog and the like button
  layout.tsx             the navigation bar
db/
  schema.ts              the blogs table
  index.ts               the database connection
  seed.mjs               resets the blogs to the hardcoded list
drizzle/                 the generated SQL migrations
drizzle.config.ts        the configuration of Drizzle Kit
e2e/run.mjs              the end to end checks
verify.mjs               the local verification of the delivery
```

## How to run it

The application needs a PostgreSQL database. The connection string is read
from the environment variable `DATABASE_URL`, which is loaded from `.env.local`
during development:

```bash
npm install
# create .env.local with DATABASE_URL="postgresql://..."
npx drizzle-kit migrate   # creates the tables of db/schema.ts
node db/seed.mjs          # optional: resets the blogs to the hardcoded list
npm run dev               # http://localhost:3000/blogs
```

```bash
npm run build
npm start                 # the production mode
```

`.env.local` is in `.gitignore`: the credentials are never committed. On
Vercel the variable is set by the Neon integration of the project.

## How it is verified

`npm run verify` runs, in order and stopping at the first failure of a step:

1. `npm run lint`
2. `npm run build`
3. the end to end tests against the development server
4. the end to end tests against the production server

The blogs are reset to the hardcoded list in the database before the end to
end tests of each mode, so every run starts from the same state.

The end to end tests use `playwright-core` with the `msedge` channel, so they
drive the Edge that is already installed on the machine and **no browser is
downloaded**. They check the list and its order, the page of one blog, the like
button (including after a reload), the creation of a blog (including after a
reload), the search and the 404 of an unknown blog.

## Notes and limits

- The pages that read the blogs are rendered at request time
  (`dynamic = "force-dynamic"`), so the list is never served from a build time
  snapshot.
- The url of a blog is rendered as a link only when it starts with `http://` or
  `https://`; any other value is shown as text.
- `node db/seed.mjs` replaces every blog of the database by the five blogs of
  the hardcoded list. The database of `.env.local` is the same database the
  deployed application uses, so running it changes what the deployed
  application shows.

## Who did what

- **Randolf Joan** - owner: takes the decisions, reviews the delivery and
  submits the exercises to the course.
- **ATLAS** - AI engineer: reads the literal statement of each exercise,
  implements it, writes the tests that prove it and verifies the result by
  running it.

## License and credits

Course material: Full Stack Open, University of Helsinki (Creative Commons
licensed). The solution code in this repository is original work.
