import { useEffect } from "react";
import { siteConfig, getAbsoluteUrl } from "../../data/seo";

// ======================================================
// UPDATE OR CREATE META TAG
// ======================================================

function setMetaTag(attribute, key, content) {
  const selector = `meta[${attribute}="${key}"]`;

  const existingTags = document.head.querySelectorAll(selector);

  let element = existingTags[0];

  // Remove duplicate metadata.

  existingTags.forEach((tag, index) => {
    if (index > 0) {
      tag.remove();
    }
  });

  // Remove metadata when no content is provided.

  if (content === null || content === undefined || content === "") {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement("meta");

    element.setAttribute(attribute, key);

    document.head.appendChild(element);
  }

  element.setAttribute("content", String(content));
}

// ======================================================
// CANONICAL URL
// ======================================================

function setCanonical(url) {
  const existingLinks = document.head.querySelectorAll('link[rel="canonical"]');

  let element = existingLinks[0];

  existingLinks.forEach((link, index) => {
    if (index > 0) {
      link.remove();
    }
  });

  if (!url) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement("link");

    element.setAttribute("rel", "canonical");

    document.head.appendChild(element);
  }

  element.setAttribute("href", url);
}

// ======================================================
// REUSABLE SEO COMPONENT
// ======================================================

export default function SEO({
  title = siteConfig.defaultTitle,
  description = siteConfig.defaultDescription,
  image = siteConfig.defaultImage,
  canonical = null,
  robots = "noindex, follow",
  type = "website",
}) {
  useEffect(() => {
    const absoluteImage = image
      ? getAbsoluteUrl(image)
      : getAbsoluteUrl(siteConfig.defaultImage);

    const canonicalUrl = canonical ? getAbsoluteUrl(canonical) : null;

    // ==================================================
    // PRIMARY SEO
    // ==================================================

    document.title = title;

    document.documentElement.lang = siteConfig.language;

    setMetaTag("name", "description", description);

    setMetaTag("name", "robots", robots);

    setMetaTag("name", "author", siteConfig.name);

    setMetaTag("name", "theme-color", "#09090b");

    // ==================================================
    // CANONICAL URL
    // ==================================================

    setCanonical(canonicalUrl);

    // ==================================================
    // OPEN GRAPH — FACEBOOK / WHATSAPP
    // ==================================================

    setMetaTag("property", "og:type", type);

    setMetaTag("property", "og:site_name", siteConfig.name);

    setMetaTag("property", "og:locale", siteConfig.locale);

    setMetaTag("property", "og:title", title);

    setMetaTag("property", "og:description", description);

    setMetaTag("property", "og:url", canonicalUrl);

    setMetaTag("property", "og:image", absoluteImage);

    setMetaTag("property", "og:image:alt", title);

    // ==================================================
    // TWITTER / X
    // ==================================================

    setMetaTag("name", "twitter:card", "summary");

    setMetaTag("name", "twitter:title", title);

    setMetaTag("name", "twitter:description", description);

    setMetaTag("name", "twitter:image", absoluteImage);

    setMetaTag("name", "twitter:image:alt", title);
  }, [title, description, image, canonical, robots, type]);

  return null;
}
