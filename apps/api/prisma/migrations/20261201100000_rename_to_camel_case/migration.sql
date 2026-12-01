-- Apply the team's naming standard: singular PascalCase tables and camelCase columns.
-- Renames keep any existing rows.
ALTER TABLE "users" RENAME TO "User";
ALTER TABLE "User" RENAME COLUMN "created_at" TO "createdAt";
ALTER TABLE "User" RENAME COLUMN "updated_at" TO "updatedAt";
ALTER TABLE "User" RENAME CONSTRAINT "users_pkey" TO "User_pkey";
ALTER INDEX "users_email_key" RENAME TO "User_email_key";