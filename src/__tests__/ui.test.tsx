import React from "react";
import { Text } from "react-native";
import { render, act, fireEvent } from "@testing-library/react-native";
import { SettingsProvider, useSettings } from "../contexts/SettingsContext";
import { Header, Button, StatusBadge, Card, ThemeToggle } from "../components/ui";
import { MovementRow } from "../components/MovementRow";

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

function ModeLabel() {
  const { resolvedMode } = useSettings();
  return <Text testID="mode">{resolvedMode}</Text>;
}

describe("shared UI renders in both themes", () => {
  it("renders header, buttons, badges and the theme toggle", async () => {
    const screen = await render(
      <SettingsProvider>
        <Header title="Dashboard" subtitle="Hello" />
        <Card>
          <Button label="Save" onPress={() => {}} />
          <StatusBadge status="low" />
        </Card>
        <ThemeToggle />
        <ModeLabel />
      </SettingsProvider>
    );
    expect(screen.getByText("Dashboard")).toBeTruthy();
    expect(screen.getByText("Save")).toBeTruthy();
    expect(screen.getByText("Low stock")).toBeTruthy();
  });

  it("the header toggle flips the mode", async () => {
    const screen = await render(
      <SettingsProvider>
        <ThemeToggle />
        <ModeLabel />
      </SettingsProvider>
    );
    const before = screen.getByTestId("mode").props.children;
    await act(async () => {
      fireEvent.press(screen.getByLabelText(/switch to (dark|light) mode/i));
    });
    expect(screen.getByTestId("mode").props.children).not.toBe(before);
  });
});
