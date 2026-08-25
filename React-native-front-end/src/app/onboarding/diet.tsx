import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import {
  ALLERGEN_OPTIONS,
  DIET_OPTIONS,
  hasNoneSelected,
  toggleAllergen,
} from "@/constants/allergens";
import { colors, spacing, typography } from "@/constants/theme";
import { useBootstrap } from "@/context/bootstrap";
import { postProfile } from "@/lib/api";
import type { Diet } from "@palate/shared/profile";

export default function OnboardingDietScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const { deviceId, refresh } = useBootstrap();
  const [allergens, setAllergens] = useState<string[]>([]);
  const [diet, setDiet] = useState<Diet | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const noneSelected = hasNoneSelected(allergens);
  const canSubmit = diet !== null && typeof name === "string" && name.length > 0 && !submitting;

  async function handleDone() {
    if (!deviceId || !diet || typeof name !== "string") return;

    setSubmitting(true);
    setError(null);

    const result = await postProfile(deviceId, {
      name,
      allergens,
      diet,
    });

    setSubmitting(false);

    if (result.status === "error") {
      setError(result.message);
      return;
    }

    await refresh();
    router.replace("/chat");
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>Almost there</Text>
        <Text style={styles.title}>Allergies & diet</Text>
        <Text style={styles.subtitle}>
          We filter the menu before the agent ever sees it — based on listed ingredients only.
        </Text>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Allergens</Text>
          <View style={styles.chipRow}>
            <Chip
              label="None"
              selected={noneSelected}
              onPress={() => setAllergens([])}
            />
            {ALLERGEN_OPTIONS.map((allergen) => (
              <Chip
                key={allergen}
                label={allergen}
                selected={allergens.includes(allergen)}
                onPress={() => setAllergens((prev) => toggleAllergen(prev, allergen))}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Diet</Text>
          <View style={styles.chipRow}>
            {DIET_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                selected={diet === option.value}
                onPress={() => setDiet(option.value)}
              />
            ))}
          </View>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button disabled={!canSubmit} label="Done" onPress={handleDone} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.lg,
    gap: spacing.lg,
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
  section: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  sectionLabel: {
    ...typography.bodyMdStrong,
    color: colors.ink,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  error: {
    ...typography.bodySm,
    color: colors.primary,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
});
