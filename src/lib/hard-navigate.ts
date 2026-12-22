/** Full page load after the session changes, so the router cache cannot show the previous person's pages. */
export function hardNavigate(path: string) {
  window.location.assign(path);
}
