import { initializeDatabase } from "../database/database";

export interface Routine {
  routineId: number;
  name: string;
  createdAt: string;
}

export interface RoutineExercise {
  id: number;
  routineId: number;
  exerciseId: string;
  exerciseOrder: number;
  sets: number;
  reps: number;
}

export interface RoutineExerciseInput {
  exerciseId: string;
  sets: number;
  reps: number;
}


function validateRoutine(
  name: string,
  exercises: RoutineExerciseInput[],
) {
  if (!name.trim()) {
    throw new Error("Routine name is required");
  }

  if (exercises.length === 0) {
    throw new Error("At least one exercise is required");
  }

  for (const exercise of exercises) {
    if (
      !Number.isSafeInteger(exercise.sets) ||
      !Number.isSafeInteger(exercise.reps) ||
      exercise.sets < 1 ||
      exercise.reps < 1
    ) {
      throw new Error("Sets and reps must be positive whole numbers");
    }
  }
}

// Create a new routine
export async function createRoutine(
  name: string,
  exercises: RoutineExerciseInput[],
) {
  validateRoutine(name, exercises);

  const db = await initializeDatabase();

  await db.withTransactionAsync(async () => {
    const existingRoutine = await db.getFirstAsync<Routine>(
      "SELECT * FROM Routine WHERE name = ? COLLATE NOCASE",
      name.trim(),
    );

    if (existingRoutine) {
      throw new Error("A routine with this name already exists");
    }

    const result = await db.runAsync(
      "INSERT INTO Routine (name) VALUES (?)",
      name.trim(),
    );

    const routineId = result.lastInsertRowId;

    for (let i = 0; i < exercises.length; i++) {
      await db.runAsync(
        `INSERT INTO RoutineExercise
         (routineId, exerciseId, exerciseOrder, sets, reps)
         VALUES (?, ?, ?, ?, ?)`,
        routineId,
        exercises[i].exerciseId,
        i + 1,
        exercises[i].sets,
        exercises[i].reps,
      );
    }
  });
}

// Retrieve all saved routines
export async function getRoutines(): Promise<Routine[]> {
  const db = await initializeDatabase();

  return db.getAllAsync<Routine>(
    "SELECT * FROM Routine ORDER BY routineId DESC",
  );
}

// Retrieve exercises belonging to a routine
export async function getRoutineExercises(
  routineId: number,
): Promise<RoutineExercise[]> {
  const db = await initializeDatabase();

  return db.getAllAsync<RoutineExercise>(
    `SELECT * FROM RoutineExercise
     WHERE routineId = ?
     ORDER BY exerciseOrder`,
    routineId,
  );
}

// Delete a saved routine
export async function deleteRoutine(routineId: number) {
  const db = await initializeDatabase();

  await db.runAsync("DELETE FROM Routine WHERE routineId = ?", routineId);
}

// Update an existing routine
export async function updateRoutine(
  routineId: number,
  name: string,
  exerciseIds: string[],
) {
  if (!name.trim()) {
    throw new Error("Routine name is required");
  }

  if (exerciseIds.length === 0) {
    throw new Error("At least one exercise is required");
  }

  const db = await initializeDatabase();

  await db.withTransactionAsync(async () => {
    const existingRoutine = await db.getFirstAsync<Routine>(
      `SELECT * FROM Routine
       WHERE name = ? COLLATE NOCASE
       AND routineId != ?`,
      name.trim(),
      routineId,
    );

    if (existingRoutine) {
      throw new Error("A routine with this name already exists");
    }

    await db.runAsync(
      "UPDATE Routine SET name = ? WHERE routineId = ?",
      name.trim(),
      routineId,
    );

    await db.runAsync(
      "DELETE FROM RoutineExercise WHERE routineId = ?",
      routineId,
    );

    for (let i = 0; i < exerciseIds.length; i++) {
      await db.runAsync(
        `INSERT INTO RoutineExercise
         (routineId, exerciseId, exerciseOrder)
         VALUES (?, ?, ?)`,
        routineId,
        exerciseIds[i],
        i + 1,
      );
    }
  });
}
