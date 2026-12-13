import React, { useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { AVATARS, getAvatar } from "../data/avatars";
import { useTranslation } from "../lib/useTranslation";
import { palette, radii, space, type } from "../constants/theme";
import { Icon } from "../constants/icons";
import PortraitMotion from "./PortraitMotion";
import PlayerAvatar from "./PlayerAvatar";
import Button from "./ui/Button";

export default function AvatarPicker({ playerName, avatarId, onSelect, onClose }) {
  const { t } = useTranslation();
  const { width, height, fontScale } = useWindowDimensions();
  const [selectedId, setSelectedId] = useState(getAvatar(avatarId).id);
  const [selectionCount, setSelectionCount] = useState(0);
  const selected = getAvatar(selectedId);
  const columns = width >= 390 && fontScale <= 1.2 ? 3 : 2;
  const label = (avatar) => t(`avatars.names.${avatar.id}`, avatar.name);

  const select = (id) => {
    setSelectedId(id);
    setSelectionCount((count) => count + 1);
    try { Promise.resolve(Haptics.selectionAsync()).catch(() => {}); } catch {}
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.overlay}>
        <View style={[styles.panel, { height: height * 0.88 }]} accessibilityViewIsModal>
          <View style={styles.header}>
            <View style={styles.heading}>
              <Text style={styles.title} accessibilityRole="header">{t("avatars.choose", "Choose an avatar")}</Text>
              <Text style={styles.playerName} numberOfLines={1}>{playerName}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.close} accessibilityRole="button"
              accessibilityLabel={t("common.cancel", "Cancel")}>
              <Icon name="close" size={24} color={palette.text} />
            </Pressable>
          </View>
          <FlatList
            key={columns}
            style={styles.list}
            data={AVATARS}
            numColumns={columns}
            keyExtractor={(item) => item.id}
            extraData={`${selectedId}-${selectionCount}`}
            contentContainerStyle={styles.grid}
            initialNumToRender={6}
            ListHeaderComponent={<Text style={styles.hint}>{t("avatars.cosmetic", "Just for fun — your avatar never changes your secret role.")}</Text>}
            renderItem={({ item }) => {
              const checked = selectedId === item.id;
              return (
                <Pressable onPress={() => select(item.id)}
                  accessibilityRole="radio" accessibilityLabel={label(item)}
                  accessibilityState={{ checked }}
                  style={[styles.choice, checked && styles.selected]}>
                  <PortraitMotion variant="pop" active={checked && selectionCount > 0} trigger={selectionCount}>
                    <PlayerAvatar avatarId={item.id} size={64} />
                  </PortraitMotion>
                  <Text style={styles.choiceLabel}>{label(item)}</Text>
                  {checked && <View style={styles.check}><Icon name="check-circle" size={20} color={palette.success} /></View>}
                </Pressable>
              );
            }}
          />
          <View style={styles.footer}>
            <Text style={styles.selectedName}>{label(selected)}</Text>
            <Text style={styles.description}>{t(`avatars.descriptions.${selected.id}`, selected.description)}</Text>
            <Button title={t("avatars.use", "Use avatar")} onPress={() => onSelect(selectedId)} />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "#000B", justifyContent: "center", alignItems: "center", padding: space.md },
  panel: { width: "100%", maxWidth: 560, maxHeight: "100%", backgroundColor: palette.panel, borderRadius: radii.xl, borderWidth: 1, borderColor: palette.line, overflow: "hidden" },
  header: { flexDirection: "row", alignItems: "center", padding: space.md, gap: space.sm },
  heading: { flex: 1 },
  title: { color: palette.text, fontSize: type.h3, fontWeight: "800" },
  playerName: { color: palette.textDim, fontSize: type.body, marginTop: 4 },
  close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  grid: { padding: space.xs },
  list: { flex: 1 },
  hint: { color: palette.textDim, fontSize: type.small, lineHeight: 20, paddingHorizontal: space.sm, marginBottom: space.sm },
  choice: { flex: 1, alignItems: "center", padding: space.sm, margin: 4, borderWidth: 2, borderColor: palette.line, borderRadius: radii.lg, gap: 8 },
  selected: { borderColor: palette.success, backgroundColor: "#77CBA510" },
  choiceLabel: { color: palette.text, textAlign: "center", fontSize: type.small, fontWeight: "600" },
  check: { position: "absolute", right: 4, top: 4 },
  footer: { padding: space.md, gap: space.xs, borderTopWidth: 1, borderTopColor: palette.line },
  selectedName: { color: palette.text, fontWeight: "800", fontSize: type.body },
  description: { color: palette.textDim, fontSize: type.small, marginBottom: space.xs },
});
