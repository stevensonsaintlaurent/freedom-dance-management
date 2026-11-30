import { useLocation } from "react-router-dom";

import SEO from "./SEO";

import { getPageSEO, normalizePath } from "../../data/seo";

// ======================================================
// AUTOMATIC ROUTE SEO
// ======================================================

export default function RouteSEO() {
  const { pathname } = useLocation();

  const path = normalizePath(pathname);

  // Individual event pages manage their own SEO.
  if (/^\/events\/[^/]+$/.test(path)) {
    return null;
  }

  const seo = getPageSEO(path);

  return (
    <SEO
      title={seo.title}
      description={seo.description}
      image={seo.image}
      canonical={seo.canonical}
      robots={seo.robots}
    />
  );
}
