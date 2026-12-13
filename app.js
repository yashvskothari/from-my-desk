// Helper to resolve image URLs using your IMAGE_REPO_BASE_URL placeholder
const THEME_STORAGE_KEY = "chronicle_theme";

function applyTheme(theme) {
  const normalized = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", normalized);
  localStorage.setItem(THEME_STORAGE_KEY, normalized);

  const iconEl = document.getElementById("theme-icon");
  const labelEl = document.getElementById("theme-label");

  if (iconEl && labelEl) {
    if (normalized === "dark") {
      iconEl.textContent = "☀️";
      labelEl.textContent = "Light Edition";
    } else {
      iconEl.textContent = "🌙";
      labelEl.textContent = "Dark Edition";
    }
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  applyTheme(current === "dark" ? "light" : "dark");
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  applyTheme(savedTheme || "dark");
}



function resolveImageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  // Ensure clean slash joining between repo base URL and filename
  const base = IMAGE_REPO_BASE_URL.endsWith("/")
    ? IMAGE_REPO_BASE_URL
    : `${IMAGE_REPO_BASE_URL}/`;
  return `${base}${path.replace(/^\//, "")}`;
}

// Estimate Medium-style reading time (220 words per minute)
function calculateReadTime(htmlContent) {
  const plainText = htmlContent.replace(/<[^>]*>/g, " ");
  const words = plainText.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min read`;
}

// Set dynamic masthead edition info
function initMasthead() {
  const editionEl = document.getElementById("current-edition-date");
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  editionEl.textContent = `EDITION NO. 0${BLOG_POSTS.length} • ${today.toUpperCase()}`;

  // Build unique category filter buttons
  const nav = document.getElementById("category-nav");
  const categories = ["All", ...new Set(BLOG_POSTS.map(post => post.category))];

  nav.innerHTML = categories
    .map(
      (cat, idx) =>
        `<button class="nav-btn ${idx === 0 ? "active" : ""}" onclick="filterCategory('${cat}', this)">${cat}</button>`
    )
    .join("");
}

// Render Front Page (Featured Lead Story + Grid)
function renderFeed(category = "All") {
  const featuredContainer = document.getElementById("featured-article");
  const gridContainer = document.getElementById("articles-grid");

  const filteredPosts =
    category === "All"
      ? BLOG_POSTS
      : BLOG_POSTS.filter(post => post.category === category);

  if (filteredPosts.length === 0) {
    featuredContainer.innerHTML = "<p>No articles published in this section yet.</p>";
    gridContainer.innerHTML = "";
    return;
  }

  // First post becomes the Front Page Lead Story
  const lead = filteredPosts[0];
  featuredContainer.innerHTML = `
    <div class="featured-card" onclick="openArticle('${lead.id}')">
      <div class="featured-image-wrap">
        <img src="${resolveImageUrl(lead.coverImage)}" alt="${lead.title}" />
      </div>
      <div>
        <span class="category-tag">Lead Story • ${lead.category}</span>
        <h2 class="featured-title">${lead.title}</h2>
        <p class="featured-excerpt">${lead.subtitle}</p>
        <div class="card-meta">${lead.date} &nbsp;·&nbsp; ${calculateReadTime(lead.content)}</div>
      </div>
    </div>
  `;

  // Remaining posts fill the 3-column newspaper grid
  const remaining = filteredPosts.slice(1);
  gridContainer.innerHTML = remaining
    .map(
      post => `
      <article class="article-card" onclick="openArticle('${post.id}')">
        <div class="card-img-wrap">
          <img src="${resolveImageUrl(post.coverImage)}" alt="${post.title}" />
        </div>
        <span class="category-tag">${post.category}</span>
        <h3 class="card-title">${post.title}</h3>
        <p class="card-excerpt">${post.subtitle}</p>
        <div class="card-meta">${post.date} &nbsp;·&nbsp; ${calculateReadTime(post.content)}</div>
      </article>
    `
    )
    .join("");
}

// Filter by Category
function filterCategory(category, btnElement) {
  document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));
  btnElement.classList.add("active");
  showHome(false);
  renderFeed(category);
}

// Open Medium-Style Article View
function openArticle(postId, updateHash = true) {
  const post = BLOG_POSTS.find(p => p.id === postId);
  if (!post) return;

  const readTime = calculateReadTime(post.content);

  document.getElementById("reader-category").textContent = post.category;
  document.getElementById("reader-meta-top").textContent = `${post.date} • ${readTime}`;
  document.getElementById("reader-title").textContent = post.title;
  document.getElementById("reader-subtitle").textContent = post.subtitle;
  document.getElementById("reader-date-readtime").textContent = `${post.date} · ${readTime}`;

  const heroImg = document.getElementById("reader-hero-img");
  const heroCaption = document.getElementById("reader-hero-caption");
  heroImg.src = resolveImageUrl(post.coverImage);
  heroImg.alt = post.title;
  heroCaption.textContent = post.coverCaption || "";

  document.getElementById("reader-body").innerHTML = post.content;

  // Toggle Views
  document.getElementById("home-view").classList.add("hidden");
  document.getElementById("article-view").classList.remove("hidden");

  if (updateHash) {
    window.location.hash = post.id;
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Return to Newspaper Front Page
function showHome(clearHash = true) {
  document.getElementById("article-view").classList.add("hidden");
  document.getElementById("home-view").classList.remove("hidden");
  document.getElementById("reading-progress").style.width = "0%";

  if (clearHash) {
    history.pushState("", document.title, window.location.pathname + window.location.search);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Update Reading Progress Bar on Scroll
window.addEventListener("scroll", () => {
  const articleView = document.getElementById("article-view");
  if (articleView.classList.contains("hidden")) return;

  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  document.getElementById("reading-progress").style.width = `${progress}%`;
});

// Support direct shareable links (e.g., yoursite.com/#art-of-slow-software)
window.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMasthead();
  renderFeed();

  const hashId = window.location.hash.replace("#", "");
  if (hashId) {
    openArticle(hashId, false);
  }
});