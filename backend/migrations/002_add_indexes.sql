-- Up Migration
CREATE INDEX idx_todos_status     ON todos (status);
CREATE INDEX idx_todos_created_at ON todos (created_at DESC);

-- Down Migration
DROP INDEX IF EXISTS idx_todos_created_at;
DROP INDEX IF EXISTS idx_todos_status;
