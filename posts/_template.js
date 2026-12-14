/**
 * POST TEMPLATE
 * Copy this file to posts/<your-slug>.js, remove this comment wrapper,
 * fill in the post, then add "<your-slug>" to posts/manifest.js.
 *
registerPost({
  id: "unique-url-slug",            // used in the link: yoursite.com/#unique-url-slug
  title: "Your Headline Goes Here",
  subtitle: "A one-sentence summary that hooks the reader.",
  category: "Essays",               // posts with the same category are grouped in the menu
  date: "December 14, 2026",        // write it like this; it is used to sort posts
  coverImage: "your-image.jpg",     // IMAGE_REPO_BASE_URL + this, or a full https:// URL
  coverCaption: "Photo caption or credit.",
  content: `
    <p>Your opening paragraph automatically gets a drop cap.</p>

    <h2>A subheading</h2>
    <p>Use <strong>bold</strong> and <em>italics</em> for emphasis. Use <mark>mark</mark> for a highlight.</p>

    <blockquote>A pull-quote or memorable line.</blockquote>

    <figure>
      <img src="${IMAGE_REPO_BASE_URL}second-image.jpg" alt="Description" />
      <figcaption>Caption for an inline image.</figcaption>
    </figure>

    <ul>
      <li>A bullet point.</li>
    </ul>
  `
});
 */
