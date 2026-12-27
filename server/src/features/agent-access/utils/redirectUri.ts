// Where the approval may be sent. Anyone can ask for access under any name, so without this list a
// stranger's link that says "Claude" could send the user's approval to the stranger.
// To let in another agent, add the callback address from its documentation.
const ALLOWED_REDIRECT_URIS = [
  // Claude on the web, the desktop and the phone: https://claude.com/docs/connectors/building/authentication
  "https://claude.ai/api/mcp/auth_callback",
];

const LOOPBACK_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

export function isAllowedRedirectUri(uri: string): boolean {
  return ALLOWED_REDIRECT_URIS.includes(uri) || isLoopback(uri);
}

// A program on the user's own computer, such as Claude Code.
export function isLoopback(uri: string): boolean {
  if (!URL.canParse(uri)) return false;
  const { protocol, hostname, username, password, hash } = new URL(uri);
  return (
    protocol === "http:" && LOOPBACK_HOSTS.includes(hostname) && !username && !password && !hash
  );
}

// A program on the user's computer gets a different port each time, so there the port may differ (RFC 8252).
export function matchesRedirectUri(requested: string, registered: string): boolean {
  if (requested === registered) return true;
  return (
    isLoopback(requested) &&
    isLoopback(registered) &&
    withoutPort(requested) === withoutPort(registered)
  );
}

function withoutPort(uri: string): string {
  const url = new URL(uri);
  url.port = "";
  return url.href;
}
