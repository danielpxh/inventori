import React from "react";
import { Text } from "react-native";
import { render, fireEvent, act } from "@testing-library/react-native";
import { SettingsProvider, useSettings } from "../contexts/SettingsContext";
import { useTheme } from "../theme/useTheme";
import { palettes, makeTypography } from "../theme";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

function Probe() {
  const { colors } = useTheme();
  const { setThemeMode, resolvedMode } = useSettings();
  return (
    <>
      <Text testID="mode">{resolvedMode}</Text>
      <Text testID="bg">{colors.background}</Text>
      <Text testID="toggle" onPress={() => setThemeMode(resolvedMode === "dark" ? "light" : "dark")}>
        toggle
      </Text>
    </>
  );
}

describe("theme switching", () => {
  it("palettes differ between light and dark", () => {
    expect(palettes.light.background).not.toBe(palettes.dark.background);
  });

  it("typography follows the palette", () => {
    expect(makeTypography(palettes.dark).body.color).toBe(palettes.dark.text);
    expect(makeTypography(palettes.light).caption.color).toBe(palettes.light.muted);
  });

  it("re-renders components with the new colours when the mode changes", async () => {
    const screen = await render(
      <SettingsProvider>
        <Probe />
      </SettingsProvider>
    );
    const before = screen.getByTestId("bg").props.children;
    await act(async () => {
      fireEvent.press(screen.getByTestId("toggle"));
    });
    const after = screen.getByTestId("bg").props.children;
    expect(after).not.toBe(before);
    expect(screen.getByTestId("bg").props.children).toBe(palettes[screen.getByTestId("mode").props.children as "light" | "dark"].background);
  });
});
