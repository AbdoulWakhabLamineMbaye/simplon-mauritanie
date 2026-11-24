import mysql from "mysql2/promise";
import { env } from "../config/index.js";

export const connectionConfig = {
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  charset: "utf8mb4",
  // Les dates sont stockées et relues en UTC, quel que soit le fuseau de la machine.
  timezone: "Z",
};

export const pool = mysql.createPool({
  ...connectionConfig,
  waitForConnections: true,
  connectionLimit: env.DB_CONNECTION_LIMIT,
  namedPlaceholders: true,
});

export async function checkDbConnection(): Promise<void> {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

export async function closeDb(): Promise<void> {
  await pool.end();
}
