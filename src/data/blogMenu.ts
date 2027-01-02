/**
 * Links for the Blog menu in Nav.astro and MobileNav.astro: the newest
 * articles by title, then "More articles".
 *
 * The navs pass in getPosts(), the list the blog page reads, so a new post
 * appears in the menu without editing this file.
 */

const MAX_ARTICLES = 10;

export interface BlogMenuLink {
  label: string;
  href: string;
}

/** `posts` must be newest first, as getPosts() returns them. */
export function blogMenuLinks(posts: { data: { title: string; url: string } }[]): BlogMenuLink[] {
  return [
    ...posts.slice(0, MAX_ARTICLES).map(({ data }) => ({ label: data.title, href: data.url })),
    { label: "More articles", href: "/blog/" },
  ];
}
