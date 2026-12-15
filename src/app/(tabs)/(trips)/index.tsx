import { router, Stack } from "expo-router";
import {
  CloudOff,
  Globe,
  Luggage,
  MapPin,
  Plus,
  Ticket,
  UserPlus,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Avatar } from "@/components/Avatar";
import { Glass } from "@/components/glass/Glass";
import { BRAND_BLUE } from "@/components/glass/GlassButton";
import { TAB_BAR_SPACE } from "@/components/glass/GlassTabBar";
import { Icon } from "@/components/Icon";
import { IconTile } from "@/components/IconTile";
import { SkyBackground } from "@/components/SkyBackground";
import { PillAction, TipCard } from "@/components/TipCard";
import { TripHeroCard } from "@/components/trip/TripHeroCard";
import { AppText, Button } from "@/components/ui";
import { useStore } from "@/data/store";
import { useTheme } from "@/theme";

const HERO = 300;

/**
 * TRIPS (home): a sky at the top with your numbers on glass, and a white
 * "My Trips" sheet that slides up over it as you scroll.
 */
export default function TripsHome() {
  const { state, refresh, syncProblem } = useStore();
  const { colors, spacing, radius } = useTheme();
  const [pulling, setPulling] = useState(false);
  const pull = async () => {
    setPulling(true);
    await refresh();
    setPulling(false);
  };
  const insets = useSafeAreaInsets();
  const ideaCount = state.trips.reduce((n, t) => n + t.places.length, 0);
  const firstTrip = state.trips[0];
  const me = state.people[state.meId];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
        <SkyBackground height={HERO + insets.top + 40}>
          <View
            style={{
              position: "absolute",
              top: insets.top + 70,
              left: 0,
              right: 0,
              alignItems: "center",
            }}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
          >
            {/* A big lens of Liquid Glass over the sky, holding a globe. */}
            <Glass
              variant="clear"
              style={{ width: 168, height: 168, borderRadius: 84 }}
            >
              <View
                style={{
                  width: 168,
                  height: 168,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon
                  sf="globe.americas.fill"
                  fallback={Globe}
                  size={96}
                  color="#FFFFFF"
                />
              </View>
            </Glass>
          </View>
        </SkyBackground>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + HERO,
          paddingBottom: TAB_BAR_SPACE,
        }}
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
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <AppText variant="title" accessibilityRole="header" style={{ flexShrink: 1 }}>
              My Trips
            </AppText>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <RoundButton
                label={firstTrip ? `Invite friends to ${firstTrip.title}` : "Join a trip with a code"}
                onPress={() => router.push(firstTrip ? `/trip/${firstTrip.id}/people` : "/join-trip")}
              >
                <Icon sf="person.badge.plus" fallback={UserPlus} size={20} color={colors.text} />
              </RoundButton>
              <RoundButton label="New trip" onPress={() => router.push("/new-trip")}>
                <Icon sf="plus" fallback={Plus} size={21} color={colors.text} />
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
          ) : state.trips.length === 0 ? (
            <TipCard
              icon={{ sf: "suitcase.fill", lucide: Luggage, color: "#1D64D8" }}
              title="Plan your first trip"
              body="Start a trip and invite friends with a code, or join a friend's trip."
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
          ) : (
            state.trips.map((t) => (
              <TripHeroCard
                key={t.id}
                trip={t}
                onPress={() => router.push(`/trip/${t.id}`)}
              />
            ))
          )}

          {state.trips.length > 0 ? (
            <View style={{ flexDirection: "row", gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Button
                  label="Join with code"
                  variant="secondary"
                  fullWidth
                  icon={
                    <Icon
                      sf="ticket"
                      fallback={Ticket}
                      size={18}
                      color={colors.text}
                    />
                  }
                  onPress={() => router.push("/join-trip")}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  label="Add a trip"
                  variant="secondary"
                  fullWidth
                  icon={
                    <Icon
                      sf="plus.circle.fill"
                      fallback={Plus}
                      size={18}
                      color={BRAND_BLUE}
                    />
                  }
                  onPress={() => router.push("/new-trip")}
                />
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Numbers on glass, floating over the sky */}
      <View
        style={{
          position: "absolute",
          top: insets.top + spacing.sm,
          left: spacing.lg,
        }}
        pointerEvents="box-none"
      >
        <Glass style={{ borderRadius: radius.pill }}>
          <View
            accessible
            accessibilityLabel={`${state.trips.length} trips, ${ideaCount} saved ideas`}
            style={{
              flexDirection: "row",
              gap: spacing.lg,
              paddingHorizontal: spacing.lg,
              minHeight: 40,
              alignItems: "center",
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <Icon
                sf="suitcase.fill"
                fallback={Luggage}
                size={16}
                color="#1D64D8"
              />
              <AppText variant="label">{state.trips.length}</AppText>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <Icon
                sf="mappin.circle.fill"
                fallback={MapPin}
                size={16}
                color="#E5484D"
              />
              <AppText variant="label">{ideaCount}</AppText>
            </View>
          </View>
        </Glass>
      </View>
    </View>
  );
}

/**
 * A round outlined button for the header, like the share and profile
 * buttons in Apple's own apps. 44 points so it's easy to tap.
 */
function RoundButton({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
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
        borderWidth: 1.5,
        borderColor: colors.border,
        backgroundColor: pressed ? colors.surfaceMuted : colors.surface,
        alignItems: "center",
        justifyContent: "center",
      })}
    >
      {children}
    </Pressable>
  );
}
