# Search identity and media

The homepage browser-tab title is `SITE_TITLE` in `lib/seo.ts`. `SITE_NAME` supplies the site-name hint for search engines and social previews. The favicon remains `app/icon.png`; the web manifest uses the same icon.

The current Vercel URL can be indexed without a custom domain. The site supplies canonical URLs, robots.txt, a sitemap and WebSite/Organization structured data. For discovery, the owner can add the exact Vercel URL as a URL-prefix property in Google Search Console, verify ownership, then submit `/sitemap.xml`. A verification token must come from the owner's account; none is fabricated here. Search engines choose when to crawl and what title/site name to show.

Public images and playable previews must be delivered to visitors' browsers. Context-menu, drag and image-only clipboard restrictions discourage casual copying but are not access control. Screenshots, developer tools and recording remain possible. Third-party players follow their platforms' own rules.

All current site-hosted audio assets are at most 30 seconds. CI and the Bandcamp refresh validate this with ffprobe before publishing. Raw preview responses carry noindex headers. Full recordings should stay outside public/ in private storage. Login-checked signed playback URLs would restrict access to authorized listeners, but still cannot prevent capture by those listeners. Removing public playback is required if even preview retrieval must be impossible.
