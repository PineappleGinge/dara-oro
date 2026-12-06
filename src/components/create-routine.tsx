import { useEffect, useState } from "react";
import { Alert, Button, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getExerciseById } from "../services/exerciseService";

import {
  createRoutine,
  deleteRoutine,
  getRoutineExercises,
  getRoutines,
  updateRoutine,
  type Routine,
  type RoutineExercise,
} from "../services/routineService";
import type { Exercise } from "../types/exercise";
import ExerciseSelection from "./exercise-selection";

type SelectedExercise = Exercise & {
  sets: string;
  reps: string;
};

export default function CreateRoutineScreen() {
  const [name, setName] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<
    SelectedExercise[]
  >([]);
  const [showExercises, setShowExercises] = useState(false);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [saving, setSaving] = useState(false);
  const [expandedRoutine, setExpandedRoutine] = useState<number | null>(null);
  const [routineExercises, setRoutineExercises] = useState<RoutineExercise[]>(
    [],
  );
  const [loadingExercises, setLoadingExercises] = useState(false);
  const [editingRoutineId, setEditingRoutineId] = useState<number | null>(null);

  // Fetch existing routines on component mount
  async function loadRoutines() {
    try {
      const data = await getRoutines();
      setRoutines(data);
    } catch (error) {
      console.error("Error fetching routines:", error);
      Alert.alert("Error", "Failed to load routines. Please try again.");
    }
  }

  useEffect(() => {
    loadRoutines();
  }, []);

  // Add an exercise with default sets and reps
  function addExercise(exercise: Exercise) {
    setSelectedExercises((previous) =>
      previous.some((item) => item.id === exercise.id)
        ? previous
        : [
            ...previous,
            {
              ...exercise,
              sets: "3",
              reps: "10",
            },
          ],
    );

    setShowExercises(false);
  }

  // Remove an exercise from the routine
  function removeExercise(id: string) {
    setSelectedExercises((previous) =>
      previous.filter((exercise) => exercise.id !== id),
    );
  }

  // Display or hide the exercises in a saved routine
  async function toggleRoutine(routineId: number) {
    if (loadingExercises) return;

    if (expandedRoutine === routineId) {
      setExpandedRoutine(null);
      setRoutineExercises([]);
      return;
    }

    setLoadingExercises(true);

    try {
      const exercises = await getRoutineExercises(routineId);

      setRoutineExercises(exercises);
      setExpandedRoutine(routineId);
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Could not load routine exercises");
    } finally {
      setLoadingExercises(false);
    }
  }

  // Update the sets or reps of a selected exercise
  function updateExercise(id: string, field: "sets" | "reps", value: string) {
    setSelectedExercises((previous) =>
      previous.map((exercise) =>
        exercise.id === id ? { ...exercise, [field]: value } : exercise,
      ),
    );
  }

  // Confirm and delete a saved routine
  function handleDeleteRoutine(routineId: number) {
    Alert.alert(
      "Delete Routine",
      "Are you sure you want to delete this routine?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteRoutine(routineId);

              setExpandedRoutine(null);
              setRoutineExercises([]);

              await loadRoutines();
            } catch (error) {
              console.error(error);
              Alert.alert("Error", "Could not delete routine");
            }
          },
        },
      ],
    );
  }

  // Populate the form with an existing routine
  function handleEditRoutine(routine: Routine) {
    const exercises: SelectedExercise[] = [];

    for (const item of routineExercises) {
      const exercise = getExerciseById(item.exerciseId);

      if (!exercise) {
        Alert.alert("Error", "Could not load an exercise");
        return;
      }

      exercises.push({
        ...exercise,
        sets: String(item.sets),
        reps: String(item.reps),
      });
    }

    setEditingRoutineId(routine.routineId);
    setName(routine.name);
    setSelectedExercises(exercises);

    setExpandedRoutine(null);
    setRoutineExercises([]);
  }

  // Cancel editing and reset the form
  function cancelEditing() {
    setEditingRoutineId(null);
    setName("");
    setSelectedExercises([]);
  }

  // Create or update a routine
  async function saveRoutine() {
    if (saving) return;

    if (!name.trim() || selectedExercises.length === 0) {
      Alert.alert(
        "Error",
        "Please provide a name and select at least one exercise.",
      );
      return;
    }

    const exercises = selectedExercises.map((exercise) => ({
      exerciseId: exercise.id,
      sets: Number(exercise.sets),
      reps: Number(exercise.reps),
    }));

    if (
      exercises.some(
        (exercise) =>
          !Number.isSafeInteger(exercise.sets) ||
          !Number.isSafeInteger(exercise.reps) ||
          exercise.sets < 1 ||
          exercise.reps < 1,
      )
    ) {
      Alert.alert(
        "Invalid Sets or Reps",
        "Sets and reps must be positive whole numbers.",
      );
      return;
    }

    setSaving(true);

    try {
      if (editingRoutineId !== null) {
        await updateRoutine(editingRoutineId, name, exercises);

        Alert.alert("Success", "Routine updated successfully!");
      } else {
        await createRoutine(name, exercises);

        Alert.alert("Success", "Routine saved successfully!");
      }

      setName("");
      setSelectedExercises([]);
      setEditingRoutineId(null);
      setExpandedRoutine(null);
      setRoutineExercises([]);

      await loadRoutines();
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "A routine with this name already exists"
      ) {
        Alert.alert("Duplicate Routine", error.message);
      } else {
        console.error(error);
        Alert.alert("Error", "Could not save routine");
      }
    } finally {
      setSaving(false);
    }
  }

  // Open exercise selection
  if (showExercises) {
    return (
      <ExerciseSelection
        onSelectExercise={addExercise}
        onCancel={() => setShowExercises(false)}
      />
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, padding: 20, backgroundColor: "white" }}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={{ color: "black", fontSize: 24 }}>
          {editingRoutineId !== null ? "Edit Routine" : "Routines"}
        </Text>

        <TextInput
          placeholder="Routine name"
          placeholderTextColor="gray"
          value={name}
          onChangeText={setName}
          style={{
            borderWidth: 1,
            borderColor: "black",
            color: "black",
            padding: 10,
            marginVertical: 10,
          }}
        />

        <Button
          title="Add Exercise"
          onPress={() => setShowExercises(true)}
          disabled={saving}
        />

        <Text style={{ color: "black", marginVertical: 10 }}>
          Selected Exercises: {selectedExercises.length}
        </Text>

        {selectedExercises.map((exercise) => (
          <View
            key={exercise.id}
            style={{
              borderWidth: 1,
              borderColor: "#cccccc",
              borderRadius: 8,
              padding: 12,
              marginBottom: 10,
            }}
          >
            <Text
              style={{
                color: "black",
                fontSize: 16,
                fontWeight: "bold",
                marginBottom: 10,
              }}
            >
              {exercise.name}
            </Text>

            <View
              style={{
                flexDirection: "row",
                gap: 10,
                marginBottom: 10,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ color: "black", marginBottom: 5 }}>Sets</Text>

                <TextInput
                  value={exercise.sets}
                  onChangeText={(value) =>
                    updateExercise(exercise.id, "sets", value)
                  }
                  keyboardType="number-pad"
                  editable={!saving}
                  style={{
                    borderWidth: 1,
                    borderColor: "gray",
                    borderRadius: 5,
                    padding: 10,
                    color: "black",
                    textAlign: "center",
                  }}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={{ color: "black", marginBottom: 5 }}>Reps</Text>

                <TextInput
                  value={exercise.reps}
                  onChangeText={(value) =>
                    updateExercise(exercise.id, "reps", value)
                  }
                  keyboardType="number-pad"
                  editable={!saving}
                  style={{
                    borderWidth: 1,
                    borderColor: "gray",
                    borderRadius: 5,
                    padding: 10,
                    color: "black",
                    textAlign: "center",
                  }}
                />
              </View>
            </View>

            <Button
              title="Remove"
              color="red"
              onPress={() => removeExercise(exercise.id)}
              disabled={saving}
            />
          </View>
        ))}

        <Button
          title={
            saving
              ? "Saving..."
              : editingRoutineId !== null
                ? "Update Routine"
                : "Save Routine"
          }
          onPress={saveRoutine}
          disabled={saving}
        />

        {editingRoutineId !== null && (
          <Button
            title="Cancel Editing"
            onPress={cancelEditing}
            disabled={saving}
            color="gray"
          />
        )}

        <Text style={{ color: "black", fontSize: 20, marginTop: 20 }}>
          Saved Routines
        </Text>

        {routines.map((routine) => (
          <View key={routine.routineId} style={{ marginVertical: 5 }}>
            <Button
              title={routine.name}
              onPress={() => toggleRoutine(routine.routineId)}
              disabled={loadingExercises || saving}
            />

            {expandedRoutine === routine.routineId &&
              routineExercises.map((item) => (
                <View key={item.id} style={{ padding: 10 }}>
                  <Text style={{ color: "black", fontWeight: "bold" }}>
                    {item.exerciseOrder}.{" "}
                    {getExerciseById(item.exerciseId)?.name ??
                      "Unknown Exercise"}
                  </Text>

                  <Text style={{ color: "gray", marginTop: 5 }}>
                    {item.sets} sets × {item.reps} reps
                  </Text>
                </View>
              ))}

            {expandedRoutine === routine.routineId && (
              <>
                <Button
                  title="Edit Routine"
                  onPress={() => handleEditRoutine(routine)}
                  disabled={
                    saving ||
                    loadingExercises ||
                    editingRoutineId !== null ||
                    name.trim().length > 0 ||
                    selectedExercises.length > 0
                  }
                />

                <Button
                  title="Delete Routine"
                  color="red"
                  disabled={
                    saving || loadingExercises || editingRoutineId !== null
                  }
                  onPress={() => handleDeleteRoutine(routine.routineId)}
                />
              </>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
