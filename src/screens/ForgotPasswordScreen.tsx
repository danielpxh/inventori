import React, { useContext, useState } from "react";
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AuthContext } from "../contexts/AuthContext";
import { Button, Field, Screen } from "../components/ui";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { isValidEmail } from "../utils/validators";
import { AuthHero } from "./AuthHero";

export default function ForgotPasswordScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { resetPassword } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleReset = async () => {
    if (!isValidEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError(undefined);
    setBusy(true);
    const err = await resetPassword(email);
    setBusy(false);
    if (err) setError(err);
    else setSent(true);
  };

  return (
    <Screen padded={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: spacing.xl }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthHero
            title="Reset password"
            subtitle="We'll email you a link to choose a new password."
          />
          <View style={{ height: spacing.xl }} />

          {sent ? (
            <View style={{ backgroundColor: colors.successSoft, borderRadius: radius.lg, padding: spacing.lg, alignItems: "center" }}>
              <MaterialCommunityIcons name="email-check-outline" size={36} color={colors.success} />
              <Text style={[typography.heading, { marginTop: spacing.sm }]}>Check your inbox</Text>
              <Text style={[typography.caption, { textAlign: "center", marginTop: 4 }]}>
                If an account exists for {email.trim()}, a reset link is on its way.
              </Text>
            </View>
          ) : (
            <>
              <Field
                label="Email"
                icon="email-outline"
                placeholder="you@company.com"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                error={error}
              />
              <Button label="Send reset link" onPress={handleReset} loading={busy} icon="send-outline" />
            </>
          )}

          <TouchableOpacity onPress={() => navigation.navigate("Login")} style={{ marginTop: spacing.xl, alignSelf: "center" }}>
            <Text style={{ color: colors.primary, fontWeight: "700" }}>← Back to sign in</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
