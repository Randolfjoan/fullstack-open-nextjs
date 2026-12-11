import Link from "next/link"

const Home = () => {
  return (
    <section>
      <h2>blogs app</h2>
      <p>
        An example app for{" "}
        <a href="https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-nextjs">
          Full Stack Open Next.js
        </a>
        .
      </p>
      <p>
        The blogs are at <Link href="/blogs">/blogs</Link>.
      </p>
    </section>
  )
}

export default Home
