import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useEffect } from "react";
import { router } from "expo-router";
import { useAuth } from "../hooks/useAuth";
import { isDevelopmentMode } from "../lib/dev-mode";

export default function IndexScreen() {
  const { session, loading } = useAuth();

  useEffect(() => {
    console.log(
      "Index screen - loading:",
      loading,
      "session:",
      !!session,
      "dev mode:",
      isDevelopmentMode()
    );

    if (!loading) {
      if (isDevelopmentMode()) {
        console.log(
          "Index: Development mode - bypassing auth, redirecting to home"
        );
        router.replace("/(tabs)/home");
      } else if (session) {
        console.log("Index: Redirecting to home with session");
        router.replace("/(tabs)/home");
      } else {
        console.log("Index: Redirecting to login - no session");
        router.replace("/(auth)/login");
      }
    }
  }, [session, loading]);

  return (
    <View style={styles.container}>
      <View style={styles.loader}>
        <ActivityIndicator
          color="white"
          size="large"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
  },
  loader: {
    width: 64,
    height: 64,
    backgroundColor: "#f97316",
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
});
