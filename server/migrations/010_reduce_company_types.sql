-- Two types are enough: a workplace, or a company that recruits for others. An agency and an outsourcer are both
-- the second. The type only describes the company: each job says which company is which.
ALTER TABLE companies DROP CONSTRAINT companies_type_check;

UPDATE companies SET type = 'recruiter' WHERE type IN ('agency', 'outsourcing');

ALTER TABLE companies ADD CONSTRAINT companies_type_check CHECK (type IN ('employer', 'recruiter'));
