import pg from "pg";
const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;
const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: /localhost|127\.0\.0\.1/.test(connectionString) ? false : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    })
  : null;

if (pool) pool.on("error", error => console.error("PostgreSQL pool error:", error));

export async function initializeMemory() {
  if (!pool) {
    console.warn("DATABASE_URL is not configured; conversation memory is disabled.");
    return;
  }
  await pool.query(`CREATE TABLE IF NOT EXISTS conversations (
    session_id TEXT PRIMARY KEY,
    history JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
}

export async function getHistory(sessionId) {
  if (!pool) return [];
  const result = await pool.query("SELECT history FROM conversations WHERE session_id = $1", [sessionId]);
  return Array.isArray(result.rows[0]?.history) ? result.rows[0].history : [];
}

export async function saveConversation(sessionId, history, question, answer) {
  if (!pool) return;
  const updated = [...(Array.isArray(history) ? history : []),
    { role: "user", content: question },
    { role: "model", content: answer }
  ].slice(-30);
  await pool.query(
    `INSERT INTO conversations (session_id, history, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (session_id) DO UPDATE
     SET history = EXCLUDED.history, updated_at = NOW()`,
    [sessionId, JSON.stringify(updated)]
  );
}

export async function closeMemory() {
  if (pool) await pool.end();
}