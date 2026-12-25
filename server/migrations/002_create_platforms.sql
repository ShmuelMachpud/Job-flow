-- Places where the user finds jobs and recruiters, such as LinkedIn. Each user has their own list.
CREATE TABLE platforms (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name       text NOT NULL,
  url        text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Also serves lookups by user_id.
CREATE UNIQUE INDEX platforms_user_id_name_key ON platforms (user_id, lower(name));

-- New users get LinkedIn when they first sign in. This gives it to the users who already exist.
INSERT INTO platforms (user_id, name, url)
SELECT id, 'LinkedIn', 'https://www.linkedin.com' FROM users;
