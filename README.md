# From my desk

**A personal space for ideas, essays, observations, and reflections.**

From my desk is a minimalist personal blogging website created to share thoughts, explore ideas, and publish articles on subjects that shape the way we understand the world.

From mathematics and science to society, international affairs, books, history, music, and personal development, this platform serves as a space for thoughtful writing and independent perspectives.

The website is designed around a simple idea: **I write, you read, and ideas keep travelling.**

---

## Features

### Publishing & Content
- Personal article publishing platform.
- Individual JavaScript files for managing blog posts.
- Centralized post manifest for registering articles.
- Automatic article loading and date-based sorting.
- Featured article displayed on the homepage.
- Category-based article filtering.
- Dedicated reading page for every article.

### Reading Experience
- Clean, minimalist editorial design.
- Responsive layout for desktop, tablet, and mobile.
- Light and dark themes.
- Persistent theme preference using local storage.
- Reading progress indicator.
- Estimated article reading time.
- Smooth page transitions.
- Back-to-home navigation.
- Back-to-top button.
- Custom Compass Rose cursor on supported desktop devices.

### Accessibility & Usability
- Semantic HTML structure.
- Keyboard-accessible navigation.
- Reduced-motion support.
- Responsive typography and layouts.
- Optimized reading experience across screen sizes.

### Visitor Access
- Public, read-only access for visitors.
- No visitor registration or login required.
- Visitors can browse, filter, and read published articles.
- Publishing and content management remain under the author's control.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Website structure and semantic markup |
| CSS3 | Styling, responsive layouts, themes, and animations |
| JavaScript (Vanilla) | Application logic, article loading, navigation, and interactions |
| Local Storage | Saving the visitor's theme preference |

### No Frameworks Required

The project is built using vanilla HTML, CSS, and JavaScript without relying on frontend frameworks or complex dependencies.

---

## Project Structure

```text
The-Thinking-Journal/
│
├── index.html
├── style.css
├── app.js
├── config.js
├── README.md
│
└── posts/
    ├── manifest.js
    ├── article-one.js
    ├── article-two.js
    └── article-three.js
```

### File Overview

- `index.html` – Main website structure.
- `style.css` – Visual design, themes, responsiveness, and animations.
- `app.js` – Main application logic and article rendering.
- `config.js` – Website configuration and image repository settings.
- `posts/manifest.js` – Registry of published article files.
- `posts/` – Individual JavaScript files containing article content.

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
```

### 2. Open the project

```bash
cd YOUR-REPOSITORY
```

### 3. Run the website

Open `index.html` in your browser.

For a better development experience, use the Live Server extension in Visual Studio Code.

---

## Adding a New Article

The website uses individual JavaScript files to manage articles.

1. Create a new JavaScript file inside the `posts/` directory.
2. Add the article object following the existing post format.
3. Register the filename in `posts/manifest.js`.
4. Add the article's cover image and content.
5. Refresh the website to see the published article.

Refer to the existing article files for the required object structure and field names.

---

## Design Philosophy

"From my desk" follows a modern minimalist editorial design philosophy.

- **Simplicity:** A clean interface without unnecessary visual elements.
- **Readability:** Typography and spacing designed for long-form reading.
- **Focus:** Content remains the centre of the experience.
- **Adaptability:** A consistent experience across devices and themes.
- **Curiosity:** A place for questioning, learning, and exploring different perspectives.

---

## Author

**Yashwardhan Kothari**

Personal blog | Independent writing | Ideas and reflections

---

*Read beyond the headlines. Think beyond the obvious.*

