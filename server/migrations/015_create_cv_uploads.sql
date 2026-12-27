-- A one-time permission for an agent to add one CV file. It ends with the agent's connection.
CREATE TABLE cv_uploads (
  -- SHA-256 of the upload's token, as in agent_tokens.
  token_hash    text PRIMARY KEY,
  user_id       integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  connection_id integer NOT NULL REFERENCES agent_connections (id) ON DELETE CASCADE,
  name          text NOT NULL,
  file_name     text NOT NULL,
  expires_at    timestamptz NOT NULL
);

CREATE INDEX cv_uploads_user_id_idx ON cv_uploads (user_id);
CREATE INDEX cv_uploads_connection_id_idx ON cv_uploads (connection_id);
