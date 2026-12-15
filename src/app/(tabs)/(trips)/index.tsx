import { router, Stack } from "expo-router";
import {
  Archive,
  ChevronDown,
  ChevronRight,
  CloudOff,
  Luggage,
  Plus,
  Ticket,
  UserPlus,
  X,
} from "lucide-react-native";
import { useRef, useState } from "react";
import { ActionSheetIOS, Platform, Pressable, RefreshControl, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/Avatar";
import { TAB_BAR_SPACE } from "@/components/glass/GlassTabBar";
import { ActivityPill } from "@/components/home/ActivityPill";
import { BrandGlobe } from "@/components/home/BrandGlobe";
import { Icon } from "@/components/Icon";
import { IconTile } from "@/components/IconTile";
import { SkyBackground } from "@/components/SkyBackground";
import { PillAction, TipCard } from "@/components/TipCard";
import { TripHeroCard } from "@/components/trip/TripHeroCard";
import { AppText, Button } from "@/components/ui";
import { useStore } from "@/data/store";
import type { Trip } from "@/domain/types";
import { useArchivedTrips } from "@/hooks/useArchivedTrips";
import { useInvitations } from "@/hooks/useInvitations";
import { countdown, isActive } from "@/services/tripProgress";
import { useTheme } from "@/theme";

/** Sky height (about 30% shorter than before, so trips show sooner). */
const HERO = 212;

/** Soonest trip first; finished trips last. */
function byDate(a: Trip, b: Trip) {
  const doneA = isActive(a) ? 0 : 1;
  const doneB = isActive(b) ? 0 : 1;
  if (doneA !== doneB) return doneA - doneB;
  return (a.startDate || "9999").localeCompare(b.startDate || "9999");
}

/**
 * TRIPS (home): a short sky with the app's globe (tap it for the Map) and
 * an activity pill (active trips and invitations), then a "My Trips" sheet
 * with a photo card for every trip.
 */
export default function TripsHome() {
  const { state, refresh, syncProblem } = useStore();
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  // With very large text the buttons move under the title so nothing gets squeezed.
  const stacked = useWindowDimensions().fontScale >= 1.6;
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [pulling, setPulling] = useState(false);
  const [activeOnly, setActiveOnly] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const archivedIds = useArchivedTrips();
  const { invitations, reload: reloadInvites } = useInvitations();

  const pull = async () => {
    setPulling(true);
    await Promise.all([refresh(), reloadInvites()]);
    setPulling(false);
  };

  const me = state.people[state.meId];
  const sorted = [...state.trips].sort(byDate);
  const current = sorted.filter((t) => !archivedIds.has(t.id));
  const archived = sorted.filter((t) => archivedIds.has(t.id));
  const activeCount = current.filter((t) => isActive(t)).length;
  const shown = activeOnly ? current.filter((t) => isActive(t)) : current;
  const soonest = current.find((t) => isActive(t) && countdown(t));
  const subtitle =
    current.length === 0
      ? undefined
      : [`${activeCount} active`, soonest ? `${soonest.title.split(" ")[0]} ${countdown(soonest)?.toLowerCase()}` : undefined]
          .filter(Boolean)
          .join(" · ");

  /** Invite: straight to People for one trip; with several, ask which one. */
  const invite = () => {
    const choices = current.filter((t) => isActive(t));
    if (choices.length === 0) return router.push("/join-trip");
    if (choices.length === 1) return router.push(`/trip/${choices[0].id}/people`);
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        { title: "Invite friends to…", options: [...choices.map((t) => t.title), "Cancel"], cancelButtonIndex: choices.length },
        (i) => {
          if (choices[i]) router.push(`/trip/${choices[i].id}/people`);
        },
      );
    } else {
      router.push(`/trip/${choices[0].id}/people`);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
        <SkyBackground height={HERO + insets.top + 48} />
      </View>

      <ScrollView
        ref={scroller}
        contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={pulling}
            onRefresh={pull}
            tintColor="#FFFFFF"
            accessibilityLabel="Pull to refresh trips"
          />
        }
      >
        {/* The sky: the globe sits in the middle and opens the Map */}
        <View style={{ height: insets.top + HERO, paddingTop: insets.top + 46, alignItems: "center" }}>
          <BrandGlobe size={104} onPress={() => router.navigate("/map")} />
          {/* Activity pill: scrolls away with the sky */}
          <View style={{ position: "absolute", top: insets.top + spacing.xs, left: spacing.lg }}>
            <ActivityPill
            activeTrips={activeCount}
            invitations={invitations.length}
            activeOnly={activeOnly}
            onTrips={() => {
              setActiveOnly((v) => !v);
              scroller.current?.scrollTo({ y: HERO - 24, animated: true });
            }}
            onInvitations={() => router.push("/invitations")}
          />
          </View>
        </View>

        <View
          style={{
            backgroundColor: colors.background,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            borderCurve: "continuous",
            minHeight: 600,
            padding: spacing.lg,
            paddingTop: spacing.xl,
            gap: spacing.lg,
            shadowColor: "#0B2A52",
            shadowOpacity: 0.08,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: -6 },
          }}
        >
          {/* Header: title on the left, actions on the right */}
          <View style={{ flexDirection: stacked ? "column" : "row", alignItems: stacked ? "flex-start" : "center", gap: spacing.md }}>
            <View style={{ flex: stacked ? undefined : 1, gap: 2 }}>
              <AppText variant="title" accessibilityRole="header">
                My Trips
              </AppText>
              {subtitle ? (
                <AppText variant="small" tone="muted" numberOfLines={3}>
                  {subtitle}
                </AppText>
              ) : null}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <RoundButton label="Invite friends" onPress={invite}>
                <Icon sf="person.badge.plus" fallback={UserPlus} size={20} color={colors.text} />
              </RoundButton>
              <RoundButton label="Create a trip" primary onPress={() => router.push("/new-trip")}>
                <Icon sf="plus" fallback={Plus} size={22} color={colors.onPrimary} />
              </RoundButton>
              {me ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Your profile"
                  onPress={() => router.navigate("/profile")}
                  hitSlop={6}
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                  <Avatar person={me} size={44} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {activeOnly ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Showing active trips only. Show all trips"
              onPress={() => setActiveOnly(false)}
              style={({ pressed }) => ({
                alignSelf: "flex-start",
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                minHeight: 36,
                paddingHorizontal: 14,
                borderRadius: 18,
                backgroundColor: pressed ? colors.surfaceMuted : colors.status.flexible.bg,
              })}
            >
              <AppText variant="small" style={{ color: colors.status.flexible.fg, fontWeight: "600" }}>
                Active trips only
              </AppText>
              <Icon sf="xmark" fallback={X} size={13} color={colors.status.flexible.fg} />
            </Pressable>
          ) : null}

          {state.trips.length === 0 && syncProblem ? (
            // Couldn't load: say why and offer a retry, instead of a misleading "No trips yet".
            <View
              style={{
                alignItems: "center",
                gap: spacing.sm,
                paddingVertical: spacing.xl,
              }}
              accessibilityLiveRegion="polite"
            >
              <IconTile
                sf="icloud.slash.fill"
                lucide={CloudOff}
                color="#C0262D"
                size={72}
              />
              <AppText variant="heading">Couldn&apos;t load your trips</AppText>
              <AppText tone="muted" style={{ textAlign: "center" }}>
                {syncProblem}
              </AppText>
              <Button label="Try again" onPress={pull} loading={pulling} />
            </View>
          ) : current.length === 0 ? (
            <TipCard
              icon={{ sf: "suitcase.fill", lucide: Luggage, color: "#1D64D8" }}
              title={archived.length > 0 ? "No trips right now" : "Plan your first trip"}
              body={
                archived.length > 0
                  ? "Your other trips are archived below. Start a new one or join a friend's."
                  : "Start a trip and invite friends with a code, or join a friend's trip."
              }
              actions={
                <>
                  <PillAction
                    label="New trip"
                    sf="plus"
                    fallback={Plus}
                    onPress={() => router.push("/new-trip")}
                  />
                  <PillAction
                    label="Join with code"
                    sf="ticket.fill"
                    fallback={Ticket}
                    onPress={() => router.push("/join-trip")}
                  />
                </>
              }
            />
          ) : shown.length === 0 ? (
            <AppText tone="muted" style={{ textAlign: "center", paddingVertical: spacing.lg }}>
              No active trips. Tap the chip above to see all of them.
            </AppText>
          ) : (
            shown.map((t) => <TripHeroCard key={t.id} trip={t} />)
          )}

          {/* Second choice under the cards: join with a code (making a trip is the blue + above) */}
          {current.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Join a trip with a code"
              accessibilityHint="Type the 6-letter code a friend shared"
              onPress={() => router.push("/join-trip")}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
                padding: spacing.md,
                paddingRight: spacing.lg,
                borderRadius: 20,
                borderCurve: "continuous",
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: pressed ? colors.surfaceMuted : colors.surface,
              })}
            >
              <IconTile sf="ticket.fill" lucide={Ticket} color="#1D64D8" size={40} />
              <View style={{ flex: 1 }}>
                <AppText variant="bodyStrong">Have a code?</AppText>
                <AppText variant="small" tone="muted">
                  Join a friend&apos;s trip
                </AppText>
              </View>
              <Icon sf="chevron.right" fallback={ChevronRight} size={16} color={colors.textMuted} />
            </Pressable>
          ) : null}

          {archived.length > 0 ? (
            <View style={{ gap: spacing.md }}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: showArchived }}
                accessibilityLabel={`Archived, ${archived.length} ${archived.length === 1 ? "trip" : "trips"}`}
                onPress={() => setShowArchived((v) => !v)}
                style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, minHeight: 44 }}
              >
                <Icon sf="archivebox" fallback={Archive} size={18} color={colors.textMuted} />
                <AppText variant="bodyStrong" tone="muted" style={{ flex: 1 }}>
                  Archived ({archived.length})
                </AppText>
                <Icon sf={showArchived ? "chevron.down" : "chevron.right"} fallback={showArchived ? ChevronDown : ChevronRight} size={16} color={colors.textMuted} />
              </Pressable>
              {showArchived ? archived.map((t) => <TripHeroCard key={t.id} trip={t} archived />) : null}
            </View>
          ) : null}
        </View>
      </ScrollView>

    </View>
  );
}

/**
 * A round outlined button for the header, like the share and profile
 * buttons in Apple's own apps. 44 points so it's easy to tap.
 */
function RoundButton({ label, onPress, children, primary = false }: { label: string; onPress: () => void; children: React.ReactNode; primary?: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: primary ? 0 : 1.5,
        borderColor: colors.border,
        backgroundColor: primary ? (pressed ? colors.primaryPressed : colors.primary) : pressed ? colors.surfaceMuted : colors.surface,
        alignItems: "center",
        justifyContent: "center",
      })}
    >
      {children}
    </Pressable>
  );
}
