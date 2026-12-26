-- The publisher can be one of the user's contacts. published_by stays for a page or a group, which is not one.
ALTER TABLE publications
  ADD COLUMN published_by_contact_id integer REFERENCES contacts (id) ON DELETE SET NULL,
  ADD CONSTRAINT publications_publisher_check CHECK (num_nonnulls(published_by, published_by_contact_id) <= 1);

CREATE INDEX publications_published_by_contact_id_idx ON publications (published_by_contact_id);
