/**
 * Site-wide settings and the post registry.
 * Load this file BEFORE the post files and app.js.
 */

// Base URL for images. Leave as "" if every post uses full https:// image URLs.
const IMAGE_REPO_BASE_URL = "https://images.unsplash.com/";

// Every post file calls registerPost({...}); this collects them.
const BLOG_POSTS = [];
function registerPost(post) {
  BLOG_POSTS.push(post);
}
