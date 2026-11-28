import { useRouter } from "expo-router";
import { Button, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView
      style={{
        flex: 1,
        padding: 20,
        backgroundColor: "white",
      }}
    >
      <Text style={{ fontSize: 32, color: "black", fontWeight: "bold" }}>
        IronQuest
      </Text>

      <Text style={{ fontSize: 16, color: "gray" }}>
        Fitness Progress Tracker
      </Text>

      <View style={{ marginTop: 30 }}>
        <Text style={{ fontSize: 24, color: "black" }}>
          Welcome to IronQuest
        </Text>

        <Text style={{ color: "black", marginVertical: 15 }}>
          Create and manage your workout routines.
        </Text>

        <Button
          title="Manage Routines"
          onPress={() => router.push("/routines")}
        />
      </View>
    </SafeAreaView>
  );
}