/** A link is active on its own path, or (except "/") on any path below it. */
export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}
