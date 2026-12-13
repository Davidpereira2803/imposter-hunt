import React, { useEffect, useState } from "react";
import { View, Text, Image, ActivityIndicator, StyleSheet, useWindowDimensions } from "react-native";
import Animated, { FadeIn, FadeInLeft, FadeInRight, ZoomIn, ReduceMotion, useReducedMotion, useSharedValue, useAnimatedStyle, withTiming, cancelAnimation } from "react-native-reanimated";
import RolePortrait from "./RolePortrait";
import { getAvatar } from "../data/avatars";
import { useTranslation } from "../lib/useTranslation";
import { palette } from "../constants/theme";

export const INTRO_DURATION = 1200;
export const EXIT_DURATION = 250;

// Root-level launch overlay: independent of navigation and cosmetic selections.
export default function LoadingScreen({ ready = false, onFinished }) {
  const reducedMotion = useReducedMotion();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const [introDone, setIntroDone] = useState(reducedMotion);
  const opacity = useSharedValue(1);
  const artworkWidth = Math.min(320, Math.max(220, width - 48));

  useEffect(() => {
    if (reducedMotion) { setIntroDone(true); return; }
    const timer = setTimeout(() => setIntroDone(true), INTRO_DURATION);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  useEffect(() => {
    if (!ready || !introDone) return;
    if (reducedMotion) { onFinished?.(); return; }
    opacity.value = withTiming(0, { duration: EXIT_DURATION, reduceMotion: ReduceMotion.System });
    const timer = setTimeout(() => onFinished?.(), EXIT_DURATION);
    return () => { clearTimeout(timer); cancelAnimation(opacity); };
  }, [ready, introDone, reducedMotion, onFinished, opacity]);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View style={[s.container, fadeStyle]} testID="launch-screen" accessibilityViewIsModal>
      <View style={[s.artwork, { width: artworkWidth, height: artworkWidth * 0.78 }]} accessible={false} importantForAccessibility="no-hide-descendants">
        <View style={s.halo} />
        <Animated.View entering={FadeInRight.delay(240).duration(450).reduceMotion(ReduceMotion.System)} style={s.left}>
          <Image source={getAvatar("melusina").source} style={{ width: artworkWidth * 0.4, height: artworkWidth * 0.46 }} resizeMode="contain" fadeDuration={0} accessible={false} />
        </Animated.View>
        <Animated.View entering={FadeInLeft.delay(320).duration(450).reduceMotion(ReduceMotion.System)} style={s.right}>
          <Image source={getAvatar("renert").source} style={{ width: artworkWidth * 0.4, height: artworkWidth * 0.46 }} resizeMode="contain" fadeDuration={0} accessible={false} />
        </Animated.View>
        <Animated.View entering={ZoomIn.duration(450).reduceMotion(ReduceMotion.System)} style={s.lion}>
          <RolePortrait role="imposter" size={artworkWidth * 0.66} />
        </Animated.View>
      </View>
      <Animated.Text entering={FadeIn.delay(550).duration(350).reduceMotion(ReduceMotion.System)} style={s.title} accessibilityRole="header">The Munkeler</Animated.Text>
      <View style={s.status} accessibilityLiveRegion="polite">
        {introDone && !ready && <>
          {!reducedMotion && <ActivityIndicator size="small" color={palette.primary} />}
          <Text style={s.text}>{t("common.loading", "Loading…")}</Text>
        </>}
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, zIndex: 100, backgroundColor: "#1C121A", justifyContent: "center", alignItems: "center", padding: 24 },
  artwork: { alignItems: "center", justifyContent: "center", marginBottom: 16 },
  halo: { position: "absolute", width: "74%", height: "94%", borderRadius: 160, backgroundColor: "#321923" },
  left: { position: "absolute", left: 0, bottom: 12 },
  right: { position: "absolute", right: 0, bottom: 12 },
  lion: { zIndex: 1 },
  title: { color: palette.text, fontSize: 30, fontWeight: "800", textAlign: "center" },
  status: { minHeight: 62, paddingTop: 24, alignItems: "center", gap: 8 },
  text: { color: palette.textDim, fontSize: 15, textAlign: "center" },
});
