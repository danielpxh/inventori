import React from "react";
import { Text, View } from "react-native";
import { Button } from "./ui";
import { spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { logError } from "../utils/logger";

type State = { error: Error | null };

/** Catches render errors so a crash shows a recovery screen instead of a blank app. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    logError(error, { componentStack: info.componentStack });
  }

  private reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;
    return <ErrorFallback onReset={this.reset} />;
  }
}

/** Recovery screen. A function component so it can read the theme. */
function ErrorFallback({ onReset }: { onReset: () => void }) {
  const { colors, typography } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: spacing.xl }}>
      <Text style={[typography.title, { textAlign: "center" }]}>Something went wrong</Text>
      <Text style={[typography.caption, { textAlign: "center", marginTop: spacing.sm, marginBottom: spacing.lg }]}>
        The problem has been noted. You can try again, and your data is safe.
      </Text>
      <Button label="Try again" onPress={onReset} />
    </View>
  );
}
