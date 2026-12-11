import { useEffect } from 'react';

const SITE_URL = import.meta.env.VITE_SITE_URL || 'http://localhost:5173';

function upsertMeta(attrName, attrValue, content) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Updates document title, meta description, Open Graph tags, canonical URL,
 * and optional JSON-LD structured data on every route change.
 */
export function useSEO({ title, description, path = '/', structuredData = null }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | UtilityHub` : 'UtilityHub — Online Utility Platform';
    const desc =
      description ||
      'Fast, private everyday tools for images, PDFs, QR codes, and developers. Built with local processing.';
    const canonicalUrl = `${SITE_URL.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`;

    document.title = fullTitle;
    upsertMeta('name', 'description', desc);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', desc);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:type', 'website');

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const existingJsonLd = document.getElementById('uh-structured-data');
    if (existingJsonLd) existingJsonLd.remove();

    if (structuredData) {
      const script = document.createElement('script');
      script.id = 'uh-structured-data';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }
  }, [title, description, path, structuredData]);
}
