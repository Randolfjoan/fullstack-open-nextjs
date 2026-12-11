# Full Stack Open: Next.js — blogs app

The exercises of [Full Stack Open: Next.js](https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-nextjs):
a blogs application built with Next.js (App Router, React Server Components and
Server Actions).

## What is inside

| Exercise | What it delivers |
|---|---|
| 1. Blog list | The navigation bar and the route `/blogs`, that renders the hardcoded list of blogs (`id`, `title`, `author`, `url`, `likes`) |
| 2. New blog | The route `/blogs/new` with a form (title, author, url) and the Server Action `createBlog`, that adds the blog and redirects back to `/blogs` |
| 3. Blog page | The dynamic route `/blogs/[id]`, that shows the title, the author, the url and the likes of one blog |
| 4. Like button | The Server Action `likeBlog`, called from a form with the blog id in a hidden field, that increments the likes by one |
| 5. Rendered in order | The list at `/blogs` is sorted by likes, the most liked blog first |
| 6. Search | A form that filters the blogs by title with the URL search parameter `filter` (`/blogs?filter=next`), so the filtered view can be bookmarked and shared |

```
app/
  actions/blogs.ts       the Server Actions createBlog and likeBlog
  services/blogs.ts      the hardcoded list and the reading and writing of the blogs
  blogs/page.tsx         the list, the order and the search
  blogs/new/page.tsx     the form of a new blog
  blogs/[id]/page.tsx    the page of one blog and the like button
  layout.tsx             the navigation bar
e2e/run.mjs              the end to end checks
verify.mjs               the local verification of the delivery
```

## How to run it

```bash
npm install
npm run dev        # http://localhost:3000/blogs
```

```bash
npm run build
npm start          # the production mode
```

## How it is verified

`npm run verify` runs, in order and stopping at the first failure of a step:

1. `npm run lint`
2. `npm run build`
3. the end to end tests against the development server
4. the end to end tests against the production server

The end to end tests use `playwright-core` with the `msedge` channel, so they
drive the Edge that is already installed on the machine and **no browser is
downloaded**. They check the list and its order, the page of one blog, the like
button (including after a reload), the creation of a blog (including after a
reload), the search and the 404 of an unknown blog.

## Notes and limits

- The blogs are kept in `data/blogs.json`, created from the hardcoded list on
  the first run. The exercises ask for the new blog and the like to be visible
  both in development and in production mode: a module level array is not
  reliable there, because the module can be evaluated more than once, so the
  state lives in a file. The file is not committed (it is in `.gitignore`), and
  the application starts from the hardcoded list on every fresh clone.
- Where the file system is read only (the serverless functions of a hosting
  platform), the file cannot be created: the blogs are then kept in the memory
  of the function instance. The list works, but a blog created by a Server
  Action is only seen by the instance that handled it, and is lost when that
  instance is shut down. Chapter 3 replaces the file with a database.
- The pages that read the blogs are rendered at request time
  (`dynamic = "force-dynamic"`), so the list is never served from a build time
  snapshot.
- The url of a blog is rendered as a link only when it starts with `http://` or
  `https://`; any other value is shown as text.
- The like and the creation are serialized in the server, so two requests never
  interleave a read and a write of the file.

## Who did what

- **Randolf Joan** - owner: takes the decisions, reviews the delivery and
  submits the exercises to the course.
- **ATLAS** - AI engineer: reads the literal statement of each exercise,
  implements it, writes the tests that prove it and verifies the result by
  running it.

## License and credits

Course material: Full Stack Open, University of Helsinki (Creative Commons
licensed). The solution code in this repository is original work.
