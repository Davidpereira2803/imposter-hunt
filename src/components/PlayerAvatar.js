import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { getAvatar, getPlayerAvatarId } from "../data/avatars";
import { useGameStore } from "../store/gameStore";
import { palette } from "../constants/theme";

// Decorative alongside the visible player name; no secret-role styling.
export default function PlayerAvatar({ avatarId, playerName, size = 48, style, testID }) {
  const avatar = getAvatar(avatarId || getPlayerAvatarId(undefined, playerName));
  return (
    <View style={[styles.frame, { width: size, height: size, borderRadius: size / 2 }, style]}
      accessible={false} importantForAccessibility="no-hide-descendants">
      <Image source={avatar.source} resizeMode="contain" fadeDuration={0}
        accessible={false} testID={testID}
        style={{ width: size * 0.88, height: size * 0.88 }} />
    </View>
  );
}

export function GamePlayerAvatar({ playerName, ...props }) {
  const avatarId = useGameStore((state) => getPlayerAvatarId(state.playerAvatars, playerName));
  return <PlayerAvatar {...props} playerName={playerName} avatarId={avatarId} />;
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: palette.backgroundDim, borderWidth: 1, borderColor: palette.line,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
});
