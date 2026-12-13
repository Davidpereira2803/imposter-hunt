import React from "react";
import { Image } from "react-native";
import { Icon } from "../constants/icons";
import { roleColors } from "../constants/theme";

const portraits = {
  imposter: require("../../assets/roles/runtime/imposter.png"),
  sheriff: require("../../assets/roles/runtime/sheriff.png"),
  jester: require("../../assets/roles/runtime/jester.png"),
};

// Render only where the role is already disclosed. Player avatars are separate.
export default function RolePortrait({ role, size = 96, style, testID }) {
  const source = Object.prototype.hasOwnProperty.call(portraits, role) ? portraits[role] : null;
  if (!source) return <Icon name="account-group" size={size} color={roleColors.civilian} style={style} />;
  return (
    <Image source={source} resizeMode="contain" fadeDuration={0}
      accessible={false} testID={testID || `role-portrait-${role}`}
      style={[{ width: size, height: size }, style]} />
  );
}
