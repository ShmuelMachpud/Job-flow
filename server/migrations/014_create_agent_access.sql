-- An AI agent that the user let into the system. Deleting it ends the agent's access at once.
CREATE TABLE agent_connections (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id      integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  client_id    text NOT NULL,
  client_name  text NOT NULL,
  last_used_at timestamptz NOT NULL DEFAULT now(),
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX agent_connections_user_id_idx ON agent_connections (user_id);

-- As in sessions, only the SHA-256 of a token or a code is kept.
CREATE TABLE agent_tokens (
  token_hash    text PRIMARY KEY,
  connection_id integer NOT NULL REFERENCES agent_connections (id) ON DELETE CASCADE,
  kind          text NOT NULL CHECK (kind IN ('access', 'refresh')),
  expires_at    timestamptz NOT NULL,
  -- When a refresh token was used and replaced. It is kept, so that using it again can be noticed.
  replaced_at   timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX agent_tokens_connection_id_idx ON agent_tokens (connection_id);

-- What the agent gets right after the user's approval, and exchanges once for tokens.
CREATE TABLE agent_authorization_codes (
  code_hash      text PRIMARY KEY,
  user_id        integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  client_id      text NOT NULL,
  client_name    text NOT NULL,
  redirect_uri   text NOT NULL,
  code_challenge text NOT NULL,
  expires_at     timestamptz NOT NULL
);

CREATE INDEX agent_authorization_codes_user_id_idx ON agent_authorization_codes (user_id);
