// End to end checks of the blogs application. The script drives the running
// server (development or production) with the Edge that is installed on the
// machine, so no browser is downloaded.
//
//   BASE_URL=http://localhost:3000 node e2e/run.mjs

import { chromium } from "playwright-core"

const base = process.env.BASE_URL ?? "http://localhost:3000"

let failures = 0
const check = (name, ok, detail = "") => {
  if (!ok) {
    failures += 1
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`)
}

const listTitles = (page) => page.locator("ul li a").allTextContents()

const browser = await chromium.launch({ channel: "msedge", headless: true })
const page = await browser.newPage()

try {
  // 1. Blog list: the hardcoded blogs, most liked first.
  await page.goto(`${base}/blogs`)
  const titles = await listTitles(page)
  check("the list shows the five hardcoded blogs", titles.length === 5, titles.join(" | "))
  check(
    "the blogs are rendered in descending order by likes",
    titles.join("|") ===
      [
        "Canonical string reduction",
        "React patterns",
        "Go To Statement Considered Harmful",
        "Type wars",
        "TDD harms architecture",
      ].join("|"),
    titles.join(" | "),
  )

  // 2. Blog page.
  await page.click('a:text-is("React patterns")')
  await page.waitForURL(`${base}/blogs/1`)
  check("the blog page shows the title", (await page.textContent("h2")) === "React patterns")
  check("the blog page shows the author", (await page.textContent("dd:nth-of-type(1)")) === "Michael Chan")
  check("the blog page shows the url", (await page.textContent("dd:nth-of-type(2)")) === "https://reactpatterns.com")
  check("the blog page shows the likes", (await page.textContent('[data-testid="likes"]')) === "7")

  // 3. Like button.
  await page.click('button:text-is("Like")')
  await page.waitForSelector('[data-testid="likes"]:text-is("8")')
  check("the like button increments the likes", true)
  await page.reload()
  check(
    "the like is kept after a reload",
    (await page.textContent('[data-testid="likes"]')) === "8",
  )
  await page.goto(`${base}/blogs`)
  const afterLike = await page.locator("ul li", { hasText: "React patterns" }).textContent()
  check("the list shows the new number of likes", afterLike.includes("8 likes"), afterLike.trim())

  // 4. New blog.
  await page.goto(`${base}/blogs/new`)
  await page.fill("#title", "Next.js notes")
  await page.fill("#author", "Matti Luukkainen")
  await page.fill("#url", "https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-nextjs")
  await page.click('button:text-is("Create")')
  await page.waitForURL(`${base}/blogs`)
  const withNew = await listTitles(page)
  check("the new blog is in the list after the redirect", withNew.includes("Next.js notes"), withNew.join(" | "))
  await page.reload()
  const withNewReloaded = await listTitles(page)
  check("the new blog is still in the list after a reload", withNewReloaded.includes("Next.js notes"))

  // 5. Search.
  await page.fill("#filter", "react")
  await page.click('button:text-is("Search")')
  await page.waitForURL(`${base}/blogs?filter=react`)
  const filtered = await listTitles(page)
  check(
    "the search filters the blogs by title",
    filtered.length === 1 && filtered[0] === "React patterns",
    filtered.join(" | "),
  )
  await page.click('a:text-is("Clear")')
  await page.waitForURL(`${base}/blogs`)
  check("clearing the search shows every blog again", (await listTitles(page)).length === 6)

  // 6. A blog that does not exist.
  const response = await page.goto(`${base}/blogs/999`)
  check("an unknown blog answers 404", response.status() === 404, String(response.status()))

  // 7. Users.
  await page.goto(`${base}/blogs`)
  await page.click('nav a:text-is("users")')
  await page.waitForURL(`${base}/users`)
  const userLinks = await listTitles(page)
  check("the users page lists the users", userLinks.join("|") === "Randolf Joan", userLinks.join(" | "))
  await page.click('a:text-is("Randolf Joan")')
  await page.waitForURL(`${base}/users/randolf`)
  check("the user page shows the name", (await page.textContent("h2")) === "Randolf Joan")
  const userBlogs = await listTitles(page)
  check(
    "the user page lists the blogs of the user",
    userBlogs.length === 6 && userBlogs.includes("Next.js notes"),
    userBlogs.join(" | "),
  )
  const unknownUser = await page.goto(`${base}/users/unknown`)
  check("an unknown user answers 404", unknownUser.status() === 404, String(unknownUser.status()))
} catch (error) {
  failures += 1
  console.log(`FAIL the run stopped with an error (${error.message})`)
} finally {
  await browser.close()
}

console.log(failures === 0 ? "E2E OK" : `E2E FAILED (${failures})`)
process.exit(failures === 0 ? 0 : 1)
