import React, { useContext, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AuthContext } from "../contexts/AuthContext";
import { Button, Field, Screen } from "../components/ui";
import { radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { isValidEmail } from "../utils/validators";
import { AuthHero } from "./AuthHero";
import { GoogleSection } from "./GoogleButton";

const REMEMBER_KEY = "auth.rememberedEmail";

export default function LoginScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(REMEMBER_KEY).then((saved) => {
      if (saved) {
        setEmail(saved);
        setRememberMe(true);
      }
    });
  }, []);

  const handleLogin = async () => {
    const next: typeof errors = {};
    if (!isValidEmail(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    if (rememberMe) await AsyncStorage.setItem(REMEMBER_KEY, email.trim());
    else await AsyncStorage.removeItem(REMEMBER_KEY);

    const err = await login(email, password);
    setBusy(false);
    // On success App.tsx swaps to the main stack automatically.
    if (err) setErrors({ form: err });
  };

  return (
    <Screen padded={false} maxWidth={460}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: spacing.xl }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <AuthHero title="Welcome back" subtitle="Sign in to manage your inventory." />

          <View style={{ height: spacing.xl }} />

          {!!errors.form && (
            <View style={{ backgroundColor: colors.dangerSoft, padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.md, flexDirection: "row", alignItems: "center" }}>
              <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.danger} />
              <Text style={{ color: colors.danger, marginLeft: 8, flex: 1, fontWeight: "500" }}>{errors.form}</Text>
            </View>
          )}

          <Field
            label="Email"
            icon="email-outline"
            placeholder="you@company.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            error={errors.email}
          />
          <Field
            label="Password"
            icon="lock-outline"
            placeholder="Your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
          />

          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.xl }}>
            <TouchableOpacity onPress={() => setRememberMe((r) => !r)} style={{ flexDirection: "row", alignItems: "center" }}>
              <MaterialCommunityIcons name={rememberMe ? "checkbox-marked" : "checkbox-blank-outline"} size={20} color={rememberMe ? colors.primary : colors.faint} />
              <Text style={[typography.caption, { marginLeft: 6, color: colors.textSecondary }]}>Remember me</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}>
              <Text style={{ color: colors.primary, fontWeight: "600", fontSize: 13 }}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          <Button label="Sign in" onPress={handleLogin} loading={busy} icon="login" />

          <GoogleSection />

          <View style={{ flexDirection: "row", justifyContent: "center", flexWrap: "wrap", marginTop: spacing.xl }}>
            <Text style={typography.caption}>New to Inventori? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Register")}>
              <Text style={{ color: colors.primary, fontWeight: "700" }}>Create an account</Text>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: spacing.lg }}>
            <TouchableOpacity onPress={() => navigation.navigate("Legal", { doc: "privacy" })}>
              <Text style={[typography.caption, { fontSize: 12 }]}>Privacy</Text>
            </TouchableOpacity>
            <Text style={[typography.caption, { fontSize: 12, marginHorizontal: 8 }]}>·</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Legal", { doc: "terms" })}>
              <Text style={[typography.caption, { fontSize: 12 }]}>Terms</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
