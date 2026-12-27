import { pool, type Queryable } from "../../../shared/db/db.js";
import type {
  AgentConnection,
  AgentIdentity,
  AuthorizationCode,
  NewToken,
  RefreshToken,
} from "../types/agentAccess.types.js";

export async function insertCode(
  codeHash: string,
  code: AuthorizationCode,
  expiresAt: Date,
): Promise<void> {
  await pool.query(
    `INSERT INTO agent_authorization_codes
       (code_hash, user_id, client_id, client_name, redirect_uri, code_challenge, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      codeHash,
      code.userId,
      code.clientId,
      code.clientName,
      code.redirectUri,
      code.codeChallenge,
      expiresAt,
    ],
  );
}

// Deletes the code, so that it works only once.
export async function takeCode(codeHash: string): Promise<AuthorizationCode | null> {
  const { rows } = await pool.query<AuthorizationCode & { expired: boolean }>(
    `DELETE FROM agent_authorization_codes WHERE code_hash = $1
     RETURNING user_id AS "userId", client_id AS "clientId", client_name AS "clientName",
       redirect_uri AS "redirectUri", code_challenge AS "codeChallenge", expires_at <= now() AS expired`,
    [codeHash],
  );
  if (!rows[0] || rows[0].expired) return null;
  const { expired: _expired, ...code } = rows[0];
  return code;
}

export async function insertConnection(
  db: Queryable,
  { userId, clientId, clientName }: AuthorizationCode,
): Promise<number> {
  const { rows } = await db.query<{ id: number }>(
    `INSERT INTO agent_connections (user_id, client_id, client_name) VALUES ($1, $2, $3) RETURNING id`,
    [userId, clientId, clientName],
  );
  return rows[0]!.id;
}

export async function insertToken(
  db: Queryable,
  connectionId: number,
  { tokenHash, kind, expiresAt }: NewToken,
): Promise<void> {
  await db.query(
    "INSERT INTO agent_tokens (token_hash, connection_id, kind, expires_at) VALUES ($1, $2, $3, $4)",
    [tokenHash, connectionId, kind, expiresAt],
  );
}

// Marks a refresh token as replaced. An agent whose answer got lost tries again with the same token, so it
// still works for one minute.
export async function takeRefreshToken(
  db: Queryable,
  tokenHash: string,
  clientId: string,
): Promise<RefreshToken | null> {
  const { rows } = await db.query<RefreshToken>(
    `UPDATE agent_tokens t SET replaced_at = COALESCE(t.replaced_at, now())
     FROM agent_connections c
     WHERE c.id = t.connection_id AND t.token_hash = $1 AND c.client_id = $2
       AND t.kind = 'refresh' AND t.expires_at > now()
     RETURNING t.connection_id AS "connectionId", t.replaced_at < now() - interval '1 minute' AS reused`,
    [tokenHash, clientId],
  );
  return rows[0] ?? null;
}

export async function findIdentity(accessTokenHash: string): Promise<AgentIdentity | null> {
  const { rows } = await pool.query<AgentIdentity>(
    `SELECT c.user_id AS "userId", c.id AS "connectionId"
     FROM agent_tokens t
     JOIN agent_connections c ON c.id = t.connection_id
     WHERE t.token_hash = $1 AND t.kind = 'access' AND t.expires_at > now()`,
    [accessTokenHash],
  );
  return rows[0] ?? null;
}

// At most once a minute, because an agent sends many requests in a row.
export async function touchConnection(id: number): Promise<void> {
  await pool.query(
    `UPDATE agent_connections SET last_used_at = now()
     WHERE id = $1 AND last_used_at < now() - interval '1 minute'`,
    [id],
  );
}

export async function findConnections(userId: number): Promise<AgentConnection[]> {
  const { rows } = await pool.query<AgentConnection>(
    `SELECT id, client_name AS "clientName",
            to_char(created_at AT TIME ZONE 'Asia/Jerusalem', 'YYYY-MM-DD') AS "connectedDate",
            to_char(last_used_at AT TIME ZONE 'Asia/Jerusalem', 'YYYY-MM-DD') AS "lastUsedDate"
     FROM agent_connections c
     WHERE user_id = $1
       AND EXISTS (SELECT 1 FROM agent_tokens t WHERE t.connection_id = c.id AND t.expires_at > now())
     ORDER BY id DESC`,
    [userId],
  );
  return rows;
}

export async function deleteConnection(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query(
    "DELETE FROM agent_connections WHERE user_id = $1 AND id = $2",
    [userId, id],
  );
  return rowCount === 1;
}

// For a refresh token that was used twice, which means that someone else may have it.
export async function deleteReusedConnection(id: number): Promise<void> {
  await pool.query("DELETE FROM agent_connections WHERE id = $1", [id]);
}

export async function deleteExpired(db: Queryable): Promise<void> {
  await db.query("DELETE FROM agent_authorization_codes WHERE expires_at <= now()");
  await db.query("DELETE FROM agent_tokens WHERE expires_at <= now()");
  await db.query(
    `DELETE FROM agent_connections c
     WHERE created_at < now() - interval '1 hour'
       AND NOT EXISTS (SELECT 1 FROM agent_tokens t WHERE t.connection_id = c.id)`,
  );
}
