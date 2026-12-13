import PortraitMotion from "../src/components/PortraitMotion";
import RolePortrait from "../src/components/RolePortrait";
import React, { useRef, useState } from "react";
import { View, Text, StyleSheet, ScrollView, useWindowDimensions, Pressable } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { tutorialSteps } from "../src/data/tutorialSteps";
import { useTranslation } from "../src/lib/useTranslation";
import Screen from "../src/components/ui/Screen";
import Title from "../src/components/ui/Title";
import Button from "../src/components/ui/Button";
import { space, palette, type } from "../src/constants/theme";
import { Icon, icons as ICONS } from "../src/constants/icons";
import PlayerAvatar from "../src/components/PlayerAvatar";
import IdentityMark from "../src/components/IdentityMark";

const TUTORIAL_SEEN_KEY = "imposter-hunt-tutorial-seen";

export default function Tutorial() {
  const router = useRouter();
  const { t } = useTranslation();
  const scrollRef = useRef(null);
  const { width: windowWidth } = useWindowDimensions();
  const [pageWidth, setPageWidth] = useState(0);
  const PAGE = pageWidth || windowWidth;
  const [currentStep, setCurrentStep] = useState(0);
  const isLastStep = currentStep === tutorialSteps.length - 1;

  const goTo = (index) => {
    setCurrentStep(index);
    scrollRef.current?.scrollTo({ x: PAGE * index, animated: true });
  };

  const handleNext = async () => {
    try { await Haptics.selectionAsync(); } catch {}
    if (isLastStep) {
      await AsyncStorage.setItem(TUTORIAL_SEEN_KEY, "true");
      router.replace("/");
    } else {
      goTo(currentStep + 1);
    }
  };

  const handleSkip = async () => {
    try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    await AsyncStorage.setItem(TUTORIAL_SEEN_KEY, "true");
    router.replace("/");
  };

  const handleBack = async () => {
    try { await Haptics.selectionAsync(); } catch {}
    if (currentStep > 0) goTo(currentStep - 1);
  };

  return (
    <Screen>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Title style={styles.title}>{t("tutorial.title", "How to Play")}</Title>
          {/* Removed page count from header */}
          {!isLastStep && (
            <Pressable onPress={handleSkip} hitSlop={8}>
              <Text style={styles.skipLink}>{t("tutorial.skip", "Skip")}</Text>
            </Pressable>
          )}
        </View>

        {/* Slides */}
        <ScrollView
          ref={scrollRef}
          horizontal
          style={styles.slides}
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onLayout={(e) => {
            const width = e.nativeEvent.layout.width;
            setPageWidth(width);
            scrollRef.current?.scrollTo({ x: width * currentStep, animated: false });
          }}
          testID="tutorial-slides"
          onMomentumScrollEnd={(e) => {
            const i = Math.round(e.nativeEvent.contentOffset.x / PAGE);
            setCurrentStep(Math.max(0, Math.min(tutorialSteps.length - 1, i)));
          }}
          contentContainerStyle={{ alignItems: "stretch" }}
        >
          {tutorialSteps.map((step, index) => {
            const iconDef = ICONS[step.icon] || ICONS.gameLogo;
            const stepKey = `step${step.id}`;
            const title = t(`tutorial.${stepKey}.title`, "");
            const description = t(`tutorial.${stepKey}.description`, "");
            const tip = t(`tutorial.${stepKey}.tip`, "");

            return (
              <ScrollView key={step.id} style={{ width: PAGE }} contentContainerStyle={styles.slide}
                nestedScrollEnabled showsVerticalScrollIndicator={false}
                accessibilityElementsHidden={index !== currentStep}
                importantForAccessibility={index === currentStep ? "auto" : "no-hide-descendants"}>
                <View style={[styles.iconContainer, step.role && styles.roleHero]}>
                  {step.icon === "gameLogo"
                    ? <IdentityMark size={92} />
                    : step.role ? <PortraitMotion active={index === currentStep}><RolePortrait role={step.role} size={144} /></PortraitMotion>
                    : <Icon name={iconDef.name} size={64} color={palette.primary} />}
                </View>

                <Text style={styles.stepTitle}>{title}</Text>
                {step.id === 8 ? (
                  <View style={styles.winCards}>
                    {["civilian", "imposter", "jester", "sheriff"].map((role, roleIndex) => (
                      <View key={role} style={styles.winCard}>
                        <PortraitMotion active={index === currentStep} delay={roleIndex * 50}>
                          <RolePortrait role={role} size={56} />
                        </PortraitMotion>
                        <View style={styles.winCopy}>
                          <Text style={styles.winTitle}>{t(`role.${role}`, role)}</Text>
                          <Text style={styles.winDescription}>{t(`tutorial.wins.${role}`, "")}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : <Text style={styles.stepDescription}>{description}</Text>}

                {step.id === 2 && (
                  <View style={styles.avatarExample}>
                    <View style={styles.avatarRow}>
                      {["roude-leiw", "melusina", "renert"].map((avatarId, avatarIndex) => (
                        <View key={avatarId} style={styles.avatarOption}>
                          <PortraitMotion active={index === currentStep} delay={avatarIndex * 60}>
                            <PlayerAvatar avatarId={avatarId} size={64} />
                          </PortraitMotion>
                          <Text style={styles.avatarName}>{t(`avatars.names.${avatarId}`, avatarId)}</Text>
                        </View>
                      ))}
                    </View>
                    <Text style={styles.winTitle}>{t("avatars.choose", "Choose an avatar")}</Text>
                    <Text style={styles.stepDescription}>{t("tutorial.avatarHelp", "")}</Text>
                    <Text style={styles.avatarNote}>{t("avatars.cosmetic", "Your avatar never changes your secret role.")}</Text>
                  </View>
                )}

                {tip && (
                  <View style={styles.tipContainer}>
                    <Icon name={ICONS.tip.name} size={ICONS.tip.size} color={palette.warn} />
                    <Text style={styles.tipText}>{tip}</Text>
                  </View>
                )}
              </ScrollView>
            );
          })}
        </ScrollView>

        {/* Dots */}
        <View style={styles.dots}>
          {tutorialSteps.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentStep && styles.dotActive]} />
          ))}
        </View>

        {/* Page count moved here */}
        <View style={styles.pageCount}>
          <Text style={styles.countText}>
            {currentStep + 1} / {tutorialSteps.length}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {currentStep > 0 && (
            <Button
              title={t("tutorial.back", "Back")}
              onPress={handleBack}
              variant="ghost"
              size="md"
            />
          )}

          <View style={styles.primaryActions}>
            <Button
              title={isLastStep ? t("tutorial.getStarted", "Get Started") : t("tutorial.next", "Next")}
              onPress={handleNext}
              variant="primary"
              size="lg"
              style={styles.nextBtn}
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: space.lg,
    paddingHorizontal: space.lg,
    paddingBottom: space.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: space.lg,
  },
  skipLink: {
    marginTop: 4,
    color: palette.textDim,
    fontSize: type.small,
    fontWeight: "700",
    opacity: 0.85,
  },

  slides: { flex: 1, minHeight: 0 },
  slide: {
    flexGrow: 1,
    paddingHorizontal: space.sm,
    paddingBottom: space.lg,
    paddingTop: space.xl,
  },
  iconContainer: {
    alignSelf: "center",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: palette.primary + "20",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: space.lg,
  },
  roleHero: { width: 168, height: 168, borderRadius: 84 },
  avatarExample: { gap: space.sm, marginBottom: space.lg },
  avatarRow: { flexDirection: "row", justifyContent: "space-around", gap: space.xs },
  avatarOption: { flex: 1, alignItems: "center", gap: space.xs },
  avatarName: { color: palette.textDim, fontSize: type.small, textAlign: "center" },
  avatarNote: { color: palette.textDim, fontSize: type.small, textAlign: "center", lineHeight: 20 },
  winCards: { gap: space.sm, marginBottom: space.lg },
  winCard: { flexDirection: "row", alignItems: "center", gap: space.md, backgroundColor: palette.panel, borderRadius: 16, padding: space.md },
  winCopy: { flex: 1, gap: space.xs },
  winTitle: { color: palette.text, fontSize: type.body, fontWeight: "800" },
  winDescription: { color: palette.textDim, fontSize: type.body, lineHeight: 24 },
  stepTitle: {
    color: palette.text,
    fontSize: type.h2,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: space.md,
  },
  stepDescription: {
    color: palette.textDim,
    fontSize: type.body,
    textAlign: "center",
    lineHeight: type.body * 1.5,
    marginBottom: space.lg,
  },
  tipContainer: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.warn + "20",
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: 12,
  },
  tipText: {
    flexShrink: 1,
    marginLeft: space.sm,
    color: palette.warn,
    fontSize: type.small,
    fontWeight: "600",
  },

  dots: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: space.md,
    marginBottom: space.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.line,
    marginHorizontal: space.xs,
  },
  dotActive: {
    backgroundColor: palette.primary,
    width: 24,
  },

  pageCount: {
    alignItems: "center",
    marginBottom: space.md,
  },
  countText: {
    color: palette.textDim,
    fontSize: type.small,
    fontWeight: "700",
    opacity: 0.8,
  },

  actions: { gap: space.md },
  primaryActions: { flexDirection: "row" },
  nextBtn: { flex: 1 },
});
