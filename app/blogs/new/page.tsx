import { createBlog } from "../../actions/blogs"

const NewBlog = () => {
  return (
    <section>
      <h2>Create a new blog</h2>
      <form action={createBlog}>
        <div>
          <label htmlFor="title">Title</label>
          <input id="title" type="text" name="title" required />
        </div>
        <div>
          <label htmlFor="author">Author</label>
          <input id="author" type="text" name="author" required />
        </div>
        <div>
          <label htmlFor="url">URL</label>
          <input id="url" type="url" name="url" required />
        </div>
        <button type="submit">Create</button>
      </form>
    </section>
  )
}

export default NewBlog
