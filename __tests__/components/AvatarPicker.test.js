import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import AvatarPicker from "../../src/components/AvatarPicker";
import { AVATARS } from "../../src/data/avatars";

jest.mock("../../src/lib/useTranslation", () => ({
  useTranslation: () => ({ t: (_key, fallback) => fallback }),
}));
jest.mock("../../src/constants/icons", () => ({ Icon: () => null }));

test("previews a selection and only commits when Use avatar is pressed", () => {
  const onSelect = jest.fn();
  const ui = render(<AvatarPicker playerName="Alice" avatarId="roude-leiw" onSelect={onSelect} onClose={jest.fn()} />);
  fireEvent.press(ui.getByRole("radio", { name: "Melusina" }));
  expect(ui.getByRole("radio", { name: "Melusina" }).props.accessibilityState.checked).toBe(true);
  expect(ui.getByText("The legendary mermaid of the Alzette.")).toBeTruthy();
  expect(onSelect).not.toHaveBeenCalled();
  fireEvent.press(ui.getByText("Use avatar"));
  expect(onSelect).toHaveBeenCalledWith("melusina");
});

test("cancelling does not commit a preview", () => {
  const onClose = jest.fn();
  const onSelect = jest.fn();
  const ui = render(<AvatarPicker playerName="Bob" avatarId="renert" onSelect={onSelect} onClose={onClose} />);
  fireEvent.press(ui.getByRole("radio", { name: "Melusina" }));
  fireEvent.press(ui.getByLabelText("Cancel"));
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onSelect).not.toHaveBeenCalled();
});

test("every supported locale has names, descriptions and picker controls for all avatars", () => {
  const locales = {
    en: require("../../src/locales/en.json"), fr: require("../../src/locales/fr.json"),
    de: require("../../src/locales/de.json"), lu: require("../../src/locales/lu.json"),
    pt: require("../../src/locales/pt.json"), es: require("../../src/locales/es.json"),
    it: require("../../src/locales/it.json"),
  };
  for (const locale of Object.values(locales)) {
    for (const key of ["choose", "change", "use", "removePlayer", "cosmetic"]) expect(locale.avatars[key]).toBeTruthy();
    for (const { id } of AVATARS) {
      expect(locale.avatars.names[id]).toBeTruthy();
      expect(locale.avatars.descriptions[id]).toBeTruthy();
    }
  }
});
