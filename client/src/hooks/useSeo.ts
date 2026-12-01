import { useEffect } from "react";

type SeoOptions = {
  title: string;
  description?: string;
  /** Canonical path, e.g. "/faq". Defaults to the current pathname. */
  path?: string;
  /** Keeps private pages (portal, admin) out of search results. */
  noindex?: boolean;
};

function upsertMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = href;
}

/**
 * Keeps the document head in sync with the rendered route.
 *
 * The shell ships one static title, so without this every client-side navigation
 * would keep the home page title in the tab, in history and in shared links.
 */
export function useSeo({ title, description, path, noindex }: SeoOptions) {
  useEffect(() => {
    document.title = title;
    upsertMeta("property", "og:title", title);

    if (description) {
      upsertMeta("name", "description", description);
      upsertMeta("property", "og:description", description);
    }

    const canonicalPath = path ?? window.location.pathname;
    upsertCanonical(`${window.location.origin}${canonicalPath}`);

    if (noindex) {
      upsertMeta("name", "robots", "noindex, nofollow");
    } else {
      document.head.querySelector('meta[name="robots"]')?.remove();
    }
  }, [title, description, path, noindex]);
}
