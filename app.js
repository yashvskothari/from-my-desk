const THEME_STORAGE_KEY = "chronicle_theme";
const SITE_TITLE = document.title;

let POSTS = [];            // loaded posts, newest first
let currentCategory = "All";
let homeScrollY = 0;       // where the front page was scrolled to when an article was opened
let currentRoute = null;   // which view is on screen ("" = front page, otherwise a post id)
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Jump without the smooth-scroll animation (used when switching pages)
function jumpTo(y) { window.scrollTo({ top: y, left: 0, behavior: "instant" }); }

/* ---------------------------------------------------------------
   Theme
   --------------------------------------------------------------- */
function applyTheme(theme) {
  const normalized = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", normalized);
  try { localStorage.setItem(THEME_STORAGE_KEY, normalized); } catch (e) {}

  const btn = document.getElementById("theme-toggle-btn");
  if (btn) btn.setAttribute("aria-checked", String(normalized === "dark"));
}

function toggleTheme() {
  const root = document.documentElement;
  root.classList.add("theme-fade"); // lets colours fade only while switching
  applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  setTimeout(() => root.classList.remove("theme-fade"), 450);
}

function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem(THEME_STORAGE_KEY); } catch (e) {}
  applyTheme(saved);
}

/* ---------------------------------------------------------------
   Helpers
   --------------------------------------------------------------- */
function resolveImageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = IMAGE_REPO_BASE_URL.endsWith("/") ? IMAGE_REPO_BASE_URL : `${IMAGE_REPO_BASE_URL}/`;
  return `${base}${path.replace(/^\//, "")}`;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, ch => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
  ));
}

// Estimate reading time (220 words per minute)
function calculateReadTime(htmlContent) {
  const plainText = htmlContent.replace(/<[^>]*>/g, " ");
  const words = plainText.trim().split(/\s+/).length;
  return `${Math.max(1, Math.ceil(words / 220))} min read`;
}

/* ---------------------------------------------------------------
   Loading posts: one file per post, listed in posts/manifest.js
   --------------------------------------------------------------- */
function loadScript(src) {
  return new Promise(resolve => {
    const s = document.createElement("script");
    s.src = src;
    s.async = false; // download in parallel, run in manifest order
    s.onload = resolve;
    s.onerror = () => {
      console.error(`Could not load ${src}. Check the name in posts/manifest.js.`);
      resolve();
    };
    document.head.appendChild(s);
  });
}

async function loadPosts() {
  await Promise.all(POST_FILES.map(name => loadScript(`posts/${name}.js`)));
  // Newest first; posts with equal dates keep manifest order (sort is stable)
  const time = p => { const t = Date.parse(p.date); return Number.isNaN(t) ? 0 : t; };
  POSTS = [...BLOG_POSTS].sort((a, b) => time(b) - time(a));
}

/* ---------------------------------------------------------------
   Masthead + front page
   --------------------------------------------------------------- */
function initMasthead() {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });
  document.getElementById("current-edition-date").textContent =
    `Edition no. ${String(POSTS.length).padStart(2, "0")} · ${today}`;

  const categories = ["All", ...new Set(POSTS.map(p => p.category))];
  const nav = document.getElementById("category-nav");
  nav.innerHTML = categories
    .map((cat, i) =>
      `<button class="nav-btn${i === 0 ? " active" : ""}" type="button" data-category="${escapeHtml(cat)}">${cat === "All" ? "All dispatches" : escapeHtml(cat)}</button>`)
    .join("");

  nav.addEventListener("click", e => {
    const btn = e.target.closest(".nav-btn");
    if (btn) filterCategory(btn.dataset.category);
  });
}

// Cards are real links (#post-id), so the browser's own history, middle-click
// and keyboard navigation all work.
function renderFeed(category = "All") {
  const featured = document.getElementById("featured-article");
  const grid = document.getElementById("articles-grid");

  const list = category === "All" ? POSTS : POSTS.filter(p => p.category === category);

  if (list.length === 0) {
    featured.innerHTML = "<p>No articles in this section yet.</p>";
    grid.innerHTML = "";
    return;
  }

  const lead = list[0];
  featured.innerHTML = `
    <a class="featured-card" href="#${encodeURIComponent(lead.id)}">
      <div class="featured-image-wrap">
        <img src="${resolveImageUrl(lead.coverImage)}" alt="${escapeHtml(lead.title)}" />
      </div>
      <div>
        <span class="category-tag">Lead story · ${escapeHtml(lead.category)}</span>
        <h2 class="featured-title"><span class="hl">${lead.title}</span></h2>
        <p class="featured-excerpt">${lead.subtitle}</p>
        <div class="card-meta">${lead.date} &nbsp;·&nbsp; ${calculateReadTime(lead.content)}</div>
      </div>
    </a>`;

  grid.innerHTML = list.slice(1).map(post => `
    <article class="article-card">
      <a class="article-link" href="#${encodeURIComponent(post.id)}">
        <div class="card-img-wrap">
          <img src="${resolveImageUrl(post.coverImage)}" alt="${escapeHtml(post.title)}" />
        </div>
        <span class="category-tag">${escapeHtml(post.category)}</span>
        <h3 class="card-title"><span class="hl">${post.title}</span></h3>
        <p class="card-excerpt">${post.subtitle}</p>
        <div class="card-meta">${post.date} &nbsp;·&nbsp; ${calculateReadTime(post.content)}</div>
      </a>
    </article>`).join("");
}

function filterCategory(category) {
  currentCategory = category;
  homeScrollY = 0;
  document.querySelectorAll(".nav-btn").forEach(btn =>
    btn.classList.toggle("active", btn.dataset.category === category));
  renderFeed(category);
  // If an article is open, leave it; otherwise just refresh the front page
  if (location.hash) goHome(); else jumpTo(0);
}

/* ---------------------------------------------------------------
   Views + routing (this is what makes the browser Back button work)
   --------------------------------------------------------------- */
function showArticle(post) {
  const homeView = document.getElementById("home-view");
  if (!homeView.classList.contains("hidden")) homeScrollY = window.scrollY;

  const readTime = calculateReadTime(post.content);
  document.getElementById("reader-category").textContent = post.category;
  document.getElementById("reader-meta-top").textContent = `${post.date} · ${readTime}`;
  document.getElementById("reader-title").textContent = post.title;
  document.getElementById("reader-subtitle").textContent = post.subtitle;
  document.getElementById("reader-date-readtime").textContent = `${post.date} · ${readTime}`;

  const heroImg = document.getElementById("reader-hero-img");
  heroImg.src = resolveImageUrl(post.coverImage);
  heroImg.alt = post.title;
  document.getElementById("reader-hero-caption").textContent = post.coverCaption || "";
  document.getElementById("reader-body").innerHTML = post.content;

  homeView.classList.add("hidden");
  document.getElementById("article-view").classList.remove("hidden");
  document.title = `${post.title} — ${SITE_TITLE}`;
  jumpTo(0);
}

function renderHome() {
  document.getElementById("article-view").classList.add("hidden");
  document.getElementById("home-view").classList.remove("hidden");
  document.getElementById("reading-progress").style.width = "0%";
  document.title = SITE_TITLE;
  jumpTo(homeScrollY);
}

// Show whatever the current URL says: #post-id = that article, no hash = front page.
// The switch is wrapped in a View Transition (a smooth cross-fade) where the browser supports it.
function route() {
  let id = "";
  try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  const post = id && POSTS.find(p => p.id === id);
  const key = post ? post.id : "";
  if (key === currentRoute) return; // hashchange and popstate can both fire; render once
  const first = currentRoute === null;
  currentRoute = key;

  const apply = () => (post ? showArticle(post) : renderHome());
  if (!first && !prefersReducedMotion && document.startViewTransition) {
    document.startViewTransition(apply);
  } else {
    apply();
  }
}

// Used by the "Back to front page" buttons and the site title.
function showHome() { goHome(); }

function goHome() {
  if (location.hash) {
    try {
      history.pushState(null, "", location.pathname + location.search);
    } catch (e) {
      location.hash = ""; // some browsers restrict pushState on file:// pages
      return;             // the hashchange event calls route()
    }
  }
  route();
}

// Back/Forward buttons and link clicks change the URL; re-route each time.
window.addEventListener("hashchange", route);
window.addEventListener("popstate", route);

// Reading progress bar + back-to-top button
window.addEventListener("scroll", () => {
  const inArticle = !document.getElementById("article-view").classList.contains("hidden");
  const topBtn = document.getElementById("top-btn");
  if (topBtn) topBtn.classList.toggle("show", inArticle && window.scrollY > 700);
  if (!inArticle) return;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
  document.getElementById("reading-progress").style.width = `${progress}%`;
}, { passive: true });

/* ---------------------------------------------------------------
   Custom cursor: Compass Rose
   --------------------------------------------------------------- */
function initCursor() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const root = document.documentElement;
  const compass = document.querySelector(".compass-cursor");

  if (!compass) return;

  const canReduceMotion = prefersReducedMotion;

  let mouseX = 0;
  let mouseY = 0;
  let currentX = 0;
  let currentY = 0;
  let hasPointerPosition = false;

  root.classList.add("has-cursor");

  window.addEventListener("mousemove", e => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!hasPointerPosition) {
      currentX = mouseX;
      currentY = mouseY;
      hasPointerPosition = true;
    }

    root.classList.add("cursor-on");

    if (canReduceMotion) {
      compass.style.left = `${mouseX}px`;
      compass.style.top = `${mouseY}px`;
    }
  }, { passive: true });

  function animateCursor() {
    if (hasPointerPosition && !canReduceMotion) {
      currentX += (mouseX - currentX) * 0.22;
      currentY += (mouseY - currentY) * 0.22;

      compass.style.left = `${currentX}px`;
      compass.style.top = `${currentY}px`;
    }

    requestAnimationFrame(animateCursor);
  }

  if (!canReduceMotion) {
    requestAnimationFrame(animateCursor);
  }

  document.addEventListener("mouseover", e => {
    const target = e.target;
    compass.classList.toggle(
      "is-hover",
      target instanceof Element &&
      !!target.closest("a, button, [role='button'], [role='switch']")
    );
  });

  window.addEventListener("mousedown", () => {
    compass.classList.add("is-down");
  });

  window.addEventListener("mouseup", () => {
    compass.classList.remove("is-down");
  });

  document.addEventListener("mouseleave", () => {
    root.classList.remove("cursor-on");
  });

  document.addEventListener("mouseenter", () => {
    if (hasPointerPosition) root.classList.add("cursor-on");
  });
}

function initTopButton() {
  const btn = document.createElement("button");
  btn.id = "top-btn";
  btn.className = "top-btn";
  btn.type = "button";
  btn.setAttribute("aria-label", "Back to top");
  btn.textContent = "↑";
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(btn);
}

/* ---------------------------------------------------------------
   Start
   --------------------------------------------------------------- */
window.addEventListener("DOMContentLoaded", async () => {
  initTheme();
  initCursor();
  initTopButton();
  if (document.startViewTransition && !prefersReducedMotion) {
    document.documentElement.classList.add("vt"); // use View Transitions instead of the CSS fallback
  }
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  await loadPosts();
  initMasthead();
  renderFeed(currentCategory);
  route();
});
