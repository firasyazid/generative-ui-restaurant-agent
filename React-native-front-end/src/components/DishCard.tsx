import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import type { Dish } from "@palate/shared/dish";

import { colors, radii, spacing, typography } from "@/constants/theme";

// `reason` deliberately isn't a prop: the agent sends one reason for the whole
// set, and it's already shown as the line of text above the carousel. Repeating
// it on every card showed the same sentence three times on screen.
type DishCardProps = {
  dish: Dish;
};

function DishCardComponent({ dish }: DishCardProps) {
  return (
    <View style={styles.card}>
      {dish.image ? (
        <Image
          source={{ uri: dish.image }}
          style={styles.photo}
          contentFit="cover"
          accessibilityLabel={dish.name}
        />
      ) : (
        <View style={[styles.photo, styles.photoPlaceholder]} />
      )}

      <View style={styles.body}>
        <View style={styles.dotLeaderRow}>
          <Text style={styles.name} numberOfLines={1}>
            {dish.name}
          </Text>
          <View style={styles.dotLeader} />
          <Text style={styles.price}>${dish.price}</Text>
        </View>

        <View style={styles.macroRow}>
          <Text style={styles.protein}>{dish.protein}g protein</Text>
          <Text style={styles.calories}>{dish.calories}cal</Text>
        </View>

        <Text style={styles.description} numberOfLines={2}>
          {dish.description}
        </Text>
      </View>
    </View>
  );
}

export const DishCard = memo(DishCardComponent);

const PHOTO_HEIGHT = 168;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface1,
    borderRadius: radii.md,
    overflow: "hidden",
    width: 240,
  },
  photo: {
    height: PHOTO_HEIGHT,
    width: "100%",
  },
  photoPlaceholder: {
    backgroundColor: colors.surface2,
  },
  body: {
    gap: spacing.xs,
    padding: spacing.md,
  },
  dotLeaderRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  name: {
    ...typography.bodyMdStrong,
    color: colors.ink,
    flexShrink: 1,
  },
  dotLeader: {
    borderBottomColor: colors.borderStrong,
    borderBottomWidth: 1,
    borderStyle: "dotted",
    flex: 1,
    marginHorizontal: spacing.xs,
  },
  price: {
    ...typography.numeric,
    color: colors.ink,
  },
  macroRow: {
    flexDirection: "row",
    gap: 14,
  },
  protein: {
    ...typography.numericSm,
    color: colors.protein,
  },
  calories: {
    ...typography.numericSm,
    color: colors.bodyMid,
  },
  description: {
    ...typography.caption,
    color: colors.bodyMid,
  },
});
