import React, { useContext, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AuthContext } from "../contexts/AuthContext";
import { Button, Field, PasswordMeter, Screen } from "../components/ui";
import { spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { isValidEmail, passwordStrength, toTitleCase } from "../utils/validators";
import { AuthHero } from "./AuthHero";
import { GoogleSection } from "./GoogleButton";

export default function RegisterScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { register } = useContext(AuthContext);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<{ firstName?: string; lastName?: string; email?: string; password?: string; confirm?: string; terms?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  const strength = useMemo(() => passwordStrength(password), [password]);

  const handleRegister = async () => {
    const next: typeof errors = {};
    if (!firstName.trim()) next.firstName = "Enter your first name.";
    if (!lastName.trim()) next.lastName = "Enter your last name.";
    if (!isValidEmail(email)) next.email = "Enter a valid email address.";
    if (password.length < 6) next.password = "Use at least 6 characters.";
    if (confirm !== password) next.confirm = "Passwords don't match.";
    if (!accepted) next.terms = "Please accept the Terms and Privacy Policy to continue.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    const err = await register(toTitleCase(firstName), toTitleCase(lastName), email, password);
    setBusy(false);
    // On success the auth listener signs the user in and App.tsx switches screens.
    if (err) setErrors({ form: err });
  };

  return (
    <Screen padded={false} maxWidth={460}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: spacing.xl }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <AuthHero title="Create account" subtitle="Start tracking your stock in minutes." />
          <View style={{ height: spacing.xl }} />

          {!!errors.form && <Text style={{ color: colors.danger, marginBottom: spacing.md, fontWeight: "500" }}>{errors.form}</Text>}

          <View style={{ flexDirection: "row" }}>
            <View style={{ flex: 1, marginRight: spacing.sm }}>
              <Field label="First name" icon="account-outline" placeholder="e.g. Test" value={firstName} onChangeText={setFirstName} autoCapitalize="words" autoComplete="given-name" error={errors.firstName} />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.sm }}>
              <Field label="Last name" placeholder="e.g. Abc" value={lastName} onChangeText={setLastName} autoCapitalize="words" autoComplete="family-name" error={errors.lastName} />
            </View>
          </View>

          <Field label="Email" icon="email-outline" placeholder="you@company.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" error={errors.email} />
          <Field label="Password" icon="lock-outline" placeholder="At least 6 characters" value={password} onChangeText={setPassword} secureTextEntry error={errors.password} />
          <PasswordMeter strength={strength} visible={password.length > 0} />
          <Field label="Confirm password" icon="lock-check-outline" placeholder="Re-enter password" value={confirm} onChangeText={setConfirm} secureTextEntry error={errors.confirm} />

          <TouchableOpacity onPress={() => setAccepted((a) => !a)} style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: errors.terms ? 4 : spacing.xl }}>
            <MaterialCommunityIcons name={accepted ? "checkbox-marked" : "checkbox-blank-outline"} size={20} color={accepted ? colors.primary : colors.faint} />
            <Text style={[typography.caption, { marginLeft: 8, flex: 1, color: colors.textSecondary }]}>
              I agree to the{" "}
              <Text style={{ color: colors.primary, fontWeight: "600" }} onPress={() => navigation.navigate("Legal", { doc: "terms" })}>
                Terms of Service
              </Text>{" "}
              and{" "}
              <Text style={{ color: colors.primary, fontWeight: "600" }} onPress={() => navigation.navigate("Legal", { doc: "privacy" })}>
                Privacy Policy
              </Text>
              .
            </Text>
          </TouchableOpacity>
          {!!errors.terms && <Text style={{ color: colors.danger, fontSize: 12, marginBottom: spacing.md }}>{errors.terms}</Text>}

          <Button label="Create account" onPress={handleRegister} loading={busy} icon="account-plus-outline" style={{ marginTop: spacing.sm }} />

          <GoogleSection label="Sign up with Google" />

          <View style={{ flexDirection: "row", justifyContent: "center", flexWrap: "wrap", marginTop: spacing.xl }}>
            <Text style={typography.caption}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text style={{ color: colors.primary, fontWeight: "700" }}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
