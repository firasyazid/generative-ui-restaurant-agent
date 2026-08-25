import { ScrollView, StyleSheet, View } from "react-native";

import { DishCard } from "@/components/DishCard";
import { colors, radii, spacing } from "@/constants/theme";
import { getDishById } from "@/lib/menu";

type DishCarouselProps = {
  ids: string[] | undefined;
  reason: string | undefined;
};

const CARD_WIDTH = 240;

// Mirrors DishCard's anatomy — photo, name/price row, macros, two description
// lines — rather than one flat block, so the real card slots into the same
// shape instead of popping into existence. Height is left to the layout so it
// tracks DishCard automatically instead of drifting from a hardcoded total.
//
// Static by design: DESIGN.md rules out shimmer and pulse, since motion on
// something about to be replaced reads as jitter.
function DishCardSkeleton() {
  return (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonPhoto} />
      <View style={styles.skeletonBody}>
        <View style={styles.skeletonTitleRow}>
          <View style={styles.skeletonName} />
          <View style={styles.skeletonPrice} />
        </View>
        <View style={styles.skeletonMacros} />
        <View style={styles.skeletonLine} />
        <View style={styles.skeletonLineShort} />
      </View>
    </View>
  );
}

// Also used by the chat screen as the loading state for a whole turn, so a
// pending answer looks the same whether or not it ends up being dish cards.
export function DishCarouselSkeleton({ count = 1 }: { count?: number }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {Array.from({ length: count }).map((_, index) => (
        // eslint-disable-next-line react/no-array-index-key -- skeleton count only, no stable identity yet
        <DishCardSkeleton key={index} />
      ))}
    </ScrollView>
  );
}

// showDishes is a render tool with no handler, so it never produces a tool
// result — ToolCallStatus stays "inProgress" forever regardless of whether
// args have actually finished streaming (there's no result to ever advance
// it to Executing/Complete). Status is therefore not a usable completeness
// signal here; the args themselves are — ids/reason only exist once the
// streamed JSON is fully parseable, so their presence is what "done" means.
export function DishCarousel({ ids, reason }: DishCarouselProps) {
  if (!ids || ids.length === 0 || !reason) {
    return <DishCarouselSkeleton count={ids?.length ?? 1} />;
  }

  const dishes = ids.flatMap((id) => {
    const dish = getDishById(id);
    if (!dish) {
      if (__DEV__) console.warn(`showDishes: unknown dish id "${id}"`);
      return [];
    }
    return [dish];
  });

  if (dishes.length === 0) return null;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {dishes.map((dish) => (
        <DishCard key={dish.id} dish={dish} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    // Without this, the row's default flex alignItems ("stretch") forces
    // every card to match the height of the tallest sibling — the empty
    // space at the bottom of a card wasn't the card's own layout, it was
    // this stretching it beyond its actual content height.
    alignItems: "flex-start",
    gap: spacing.md,
    paddingVertical: spacing.xxs,
  },
  // Same surface + radius + width as a real DishCard, so the swap is a
  // fill-in rather than a shape change.
  skeletonCard: {
    backgroundColor: colors.surface1,
    borderRadius: radii.md,
    overflow: "hidden",
    width: CARD_WIDTH,
  },
  skeletonPhoto: {
    backgroundColor: colors.surface2,
    height: 168,
    width: "100%",
  },
  skeletonBody: {
    gap: spacing.xs,
    padding: spacing.md,
  },
  skeletonTitleRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  skeletonName: {
    backgroundColor: colors.surface2,
    borderRadius: radii.sm,
    height: 16,
    width: 132,
  },
  skeletonPrice: {
    backgroundColor: colors.surface2,
    borderRadius: radii.sm,
    height: 14,
    width: 34,
  },
  skeletonMacros: {
    backgroundColor: colors.surface2,
    borderRadius: radii.sm,
    height: 12,
    width: 104,
  },
  skeletonLine: {
    backgroundColor: colors.surface2,
    borderRadius: radii.sm,
    height: 11,
    width: "100%",
  },
  skeletonLineShort: {
    backgroundColor: colors.surface2,
    borderRadius: radii.sm,
    height: 11,
    width: "62%",
  },
});
