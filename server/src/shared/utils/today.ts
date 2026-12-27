// The users' calendar day, as YYYY-MM-DD. The server's own clock is in another time zone.
export function getToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(new Date());
}
