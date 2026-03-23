-- Add social links to users table
ALTER TABLE users ADD COLUMN github_link VARCHAR(255);
ALTER TABLE users ADD COLUMN linkedin_link VARCHAR(255);
