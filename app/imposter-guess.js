import RolePortrait from "../src/components/RolePortrait";
import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Keyboard,
  ScrollView,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import Animated, { FadeInUp, ReduceMotion } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useGameStore } from "../src/store/gameStore";
import { useTranslation } from "../src/lib/useTranslation";
import Screen from "../src/components/ui/Screen";
import Title from "../src/components/ui/Title";
import Button from "../src/components/ui/Button";
import Input from "../src/components/ui/Input";
import Card from "../src/components/ui/Card";
import { GamePlayerAvatar } from "../src/components/PlayerAvatar";
import { space, palette, type } from "../src/constants/theme";

export default function ImposterGuess() {
  const router = useRouter();
  const { source } = useLocalSearchParams();
  const wasVotedOut = source === "voted-out";

  const { t } = useTranslation();
  const { players, imposterIndex, secretWord, _hydrated } = useGameStore();
  const [guess, setGuess] = useState("");
  const submissionInProgress = useRef(false);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener("hardwareBackPress", () => {
      Alert.alert(
        t("imposterGuess.cancelTitle", "Cancel Guess?"),
        t(
          "imposterGuess.backWarning",
          "Going back counts as passing your guess. Civilians will win."
        ),
        [
          { text: t("imposterGuess.stay", "Stay"), style: "cancel" },
          {
            text: t("common.cancel", "Cancel"),
            style: "destructive",
            onPress: handleCancel,
          },
        ]
      );
      return true;
    });

    return () => backHandler.remove();
  }, [t]);

  useEffect(() => {
    if (_hydrated === false) return;
    if (!players?.length || imposterIndex == null || !secretWord) {
      router.replace("/setup");
    }
  }, [players, imposterIndex, secretWord, _hydrated, router]);

  const resolveGuess = async () => {
    if (submissionInProgress.current) return;
    submissionInProgress.current = true;

    const clean = (s) => {
      if (!s) return "";
      return String(s)
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\s]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    };

    const cleanedGuess = clean(guess);
    const cleanedSecret = clean(secretWord);
    const isCorrect = cleanedGuess === cleanedSecret;

    try {
      if (isCorrect) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (e) {}

    Keyboard.dismiss();

    router.replace({
      pathname: "/results",
      params: { winner: isCorrect ? "imposter" : "civilians" },
    });
  };

  const confirmGuess = () => {
    if (!guess.trim() || submissionInProgress.current) return;
    Keyboard.dismiss();
    Alert.alert(
      t("imposterGuess.confirmTitle", "Lock in your guess?"),
      t("imposterGuess.confirmMessage", "This is your one chance. A wrong answer gives the civilians the win."),
      [
        { text: t("imposterGuess.keepThinking", "Keep thinking"), style: "cancel" },
        { text: t("imposterGuess.confirmSubmit", "Submit final guess"), style: "destructive", onPress: resolveGuess },
      ]
    );
  };

  const handleCancel = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {}

    Keyboard.dismiss();

    router.replace({
      pathname: "/results",
      params: { winner: "civilians" },
    });
  };

  const cancel = () => {
    Alert.alert(
      t("imposterGuess.cancelTitle", "Cancel Guess?"),
      t(
        "imposterGuess.cancelWarning",
        "This is your only chance. Canceling means you pass and civilians win."
      ),
      [
        { text: t("imposterGuess.stay", "Stay"), style: "cancel" },
        {
          text: t("imposterGuess.passAndLose", "Pass & Lose"),
          style: "destructive",
          onPress: handleCancel,
        },
      ]
    );
  };

  const imposterName = players?.[imposterIndex] || t("imposterGuess.imposterFallback", "Imposter");

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Title style={styles.title}>{t("imposterGuess.title", "Final Guess")}</Title>

          <Animated.View entering={FadeInUp.duration(280).reduceMotion(ReduceMotion.System)}>
          <Card style={styles.infoCard}>
            <RolePortrait role="imposter" size={104} />
            <GamePlayerAvatar playerName={players?.[imposterIndex]} size={72} style={{ alignSelf: "center", marginBottom: space.sm }} />
            <Text style={styles.imposterLabel}>{t("role.imposter", "Imposter")}</Text>
            <Text style={styles.imposterName}>{imposterName}</Text>
            <Text style={styles.instruction}>
              {wasVotedOut
                ? t(
                    "imposterGuess.votedOutInstruction",
                    "You were voted out. Final chance: guess the secret word. Correct = you win. Wrong = civilians win."
                  )
                : t(
                    "imposterGuess.instruction",
                    "One chance only. Guess the secret word.\nCorrect = you win. Wrong = civilians win."
                  )}
            </Text>
          </Card>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(70).duration(280).reduceMotion(ReduceMotion.System)}>
          <Input
            autoFocus
            placeholder={t("imposterGuess.placeholder", "Type your guess...")}
            value={guess}
            onChangeText={setGuess}
            onSubmitEditing={confirmGuess}
            returnKeyType="done"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            spellCheck={false}
            style={styles.input}
          />
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(140).duration(280).reduceMotion(ReduceMotion.System)} style={styles.actions}>
            <Button
              title={t("imposterGuess.submit", "Submit Guess")}
              onPress={confirmGuess}
              variant="primary"
              size="lg"
              disabled={!guess.trim()}
            />

            <Button
              title={t("imposterGuess.passButton", "Pass (Lose)")}
              onPress={cancel}
              variant="ghost"
              size="md"
            />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: space.lg,
    paddingHorizontal: space.lg,
  },
  title: {
    marginBottom: space.xl,
  },
  infoCard: {
    alignItems: "center",
    marginBottom: space.xl,
    paddingVertical: space.xl,
  },
  imposterLabel: {
    color: palette.textDim,
    fontSize: type.small,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: space.xs,
  },
  imposterName: {
    textAlign: "center",
    color: palette.danger,
    fontSize: type.h1,
    fontWeight: "900",
    marginBottom: space.md,
  },
  instruction: {
    color: palette.textDim,
    fontSize: type.body,
    textAlign: "center",
    lineHeight: 22,
  },
  input: {
    marginBottom: space.xl,
  },
  actions: {
    gap: space.md,
  },
});
