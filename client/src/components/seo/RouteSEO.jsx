import { useLocation } from "react-router-dom";

import SEO from "./SEO";

import { getPageSEO } from "../../data/seo";

// ======================================================
// AUTOMATIC ROUTE SEO
// ======================================================

export default function RouteSEO() {
  const { pathname } = useLocation();

  const seo = getPageSEO(pathname);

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
