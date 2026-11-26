// Only drafts are excluded at build time. Future-dated posts are built too and
// hidden client-side by date (see BaseLayout.astro) unless PUBLIC_PREVIEW=true.
export function isPublished(data: { draft?: boolean }): boolean {
  return !data.draft;
}
