import pg from "pg";

// https://www.postgresql.org/docs/current/errcodes-appendix.html
const FOREIGN_KEY_VIOLATION = "23503";
const UNIQUE_VIOLATION = "23505";

// Also when deleting a row that other rows still point to.
export function isForeignKeyViolation(err: unknown): boolean {
  return err instanceof pg.DatabaseError && err.code === FOREIGN_KEY_VIOLATION;
}

export function isUniqueViolation(err: unknown): boolean {
  return err instanceof pg.DatabaseError && err.code === UNIQUE_VIOLATION;
}
