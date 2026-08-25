import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/TextInput";
import { colors, spacing, typography } from "@/constants/theme";

export default function OnboardingNameScreen() {
  const [name, setName] = useState("");
  const trimmed = name.trim();
  const canContinue = trimmed.length > 0;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.eyebrow}>Welcome</Text>
          <Text style={styles.title}>What should we call you?</Text>
          <Text style={styles.subtitle}>We use your name to greet you in chat — nothing else.</Text>
          <TextInput
            autoCapitalize="words"
            autoCorrect={false}
            autoFocus
            onChangeText={setName}
            placeholder="Your name"
            returnKeyType="next"
            value={name}
          />
        </View>
        <Button
          disabled={!canContinue}
          label="Continue"
          onPress={() =>
            router.push({
              pathname: "/onboarding/diet",
              params: { name: trimmed },
            })
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    gap: spacing.lg,
    paddingTop: spacing.xxl,
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.bodyMid,
  },
  title: {
    ...typography.displayMd,
    color: colors.ink,
  },
  subtitle: {
    ...typography.bodyMd,
    color: colors.body,
  },
});
