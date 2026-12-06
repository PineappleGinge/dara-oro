import * as SQLite from "expo-sqlite";

export async function initializeDatabase() {
  const db = await SQLite.openDatabaseAsync("ironquest.db");

  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS Routine (
      routineId INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS RoutineExercise (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      routineId INTEGER NOT NULL,
      exerciseId TEXT NOT NULL,
      exerciseOrder INTEGER NOT NULL,
      sets INTEGER NOT NULL DEFAULT 3,
      reps INTEGER NOT NULL DEFAULT 10,
      FOREIGN KEY (routineId)
        REFERENCES Routine(routineId) ON DELETE CASCADE
    );
  `);

  // Check existing database columns
  const columns = await db.getAllAsync<{ name: string }>(
    "PRAGMA table_info(RoutineExercise)",
  );

  // Add sets if the column does not exist
  if (!columns.some((column) => column.name === "sets")) {
    await db.execAsync(`
      ALTER TABLE RoutineExercise
      ADD COLUMN sets INTEGER NOT NULL DEFAULT 3;
    `);
  }

  // Add reps if the column does not exist
  if (!columns.some((column) => column.name === "reps")) {
    await db.execAsync(`
      ALTER TABLE RoutineExercise
      ADD COLUMN reps INTEGER NOT NULL DEFAULT 10;
    `);
  }

  return db;
}