// Profile: edit name, see account email, change password.
import React, { useContext, useMemo, useState } from "react";
import { View, Text, Alert } from "react-native";
import { AuthContext } from "../contexts/AuthContext";
import { Button, Card, Field, Header, KeyValue, PasswordMeter, Screen, SectionHeader } from "../components/ui";
import { deleteAccountRemote } from "../services/account";
import { spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { passwordStrength, splitName, toTitleCase } from "../utils/validators";

export default function ProfileScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { user, updateName, changePassword, logout } = useContext(AuthContext);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = () => {
    Alert.alert(
      "Delete account?",
      "All your products and movement history will be permanently deleted. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteAccountRemote();
              await logout();
            } catch (e: any) {
              setDeleting(false);
              Alert.alert("Could not delete account", e?.message ?? "Please try again.");
            }
          },
        },
      ]
    );
  };
  const initial = splitName(user?.displayName ?? "");
  const [firstName, setFirstName] = useState(initial.firstName);
  const [lastName, setLastName] = useState(initial.lastName);
  const [nameError, setNameError] = useState<string | undefined>();
  const [savingName, setSavingName] = useState(false);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwErrors, setPwErrors] = useState<{ current?: string; next?: string; confirm?: string; form?: string }>({});
  const [savingPw, setSavingPw] = useState(false);
  const strength = useMemo(() => passwordStrength(next), [next]);

  const saveName = async () => {
    if (!firstName.trim()) return setNameError("Enter your first name.");
    setNameError(undefined);
    setSavingName(true);
    const err = await updateName(toTitleCase(firstName), toTitleCase(lastName));
    setSavingName(false);
    if (err) setNameError(err);
    else {
      setFirstName(toTitleCase(firstName));
      setLastName(toTitleCase(lastName));
      Alert.alert("Saved", "Your name has been updated.");
    }
  };

  const savePassword = async () => {
    const e: typeof pwErrors = {};
    if (!current) e.current = "Enter your current password.";
    if (next.length < 6) e.next = "Use at least 6 characters.";
    if (next === current && next) e.next = "Choose a password different from your current one.";
    if (confirm !== next) e.confirm = "Passwords don't match.";
    setPwErrors(e);
    if (Object.keys(e).length) return;
    setSavingPw(true);
    const err = await changePassword(current, next);
    setSavingPw(false);
    if (err) return setPwErrors({ form: err });
    setCurrent("");
    setNext("");
    setConfirm("");
    Alert.alert("Password changed", "Use your new password next time you sign in.");
  };

  return (
    <Screen scroll>
      <Header title="Profile" subtitle="Your account details" onBack={() => navigation.goBack()} />

      <SectionHeader title="Personal details" />
      <Card>
        <View style={{ flexDirection: "row" }}>
          <View style={{ flex: 1, marginRight: spacing.sm }}>
            <Field label="First name" value={firstName} onChangeText={setFirstName} autoCapitalize="words" error={nameError} />
          </View>
          <View style={{ flex: 1, marginLeft: spacing.sm }}>
            <Field label="Last name" value={lastName} onChangeText={setLastName} autoCapitalize="words" />
          </View>
        </View>
        <Button label="Save name" icon="content-save-outline" onPress={saveName} loading={savingName} />
        <View style={{ marginTop: spacing.lg }}>
          <KeyValue label="Email" value={user?.email ?? "—"} last />
        </View>
      </Card>

      <SectionHeader title="Change password" />
      <Card>
        {!!pwErrors.form && <Text style={{ color: colors.danger, marginBottom: spacing.md, fontWeight: "500" }}>{pwErrors.form}</Text>}
        <Field label="Current password" icon="lock-outline" value={current} onChangeText={setCurrent} secureTextEntry error={pwErrors.current} />
        <Field label="New password" icon="lock-plus-outline" value={next} onChangeText={setNext} secureTextEntry error={pwErrors.next} />
        <PasswordMeter strength={strength} visible={next.length > 0} />
        <Field label="Confirm new password" icon="lock-check-outline" value={confirm} onChangeText={setConfirm} secureTextEntry error={pwErrors.confirm} />
        <Button label="Update password" icon="shield-key-outline" onPress={savePassword} loading={savingPw} />
        <Text style={[typography.caption, { marginTop: spacing.md }]}>
          You'll be asked for your current password to confirm it's you.
        </Text>
      </Card>

      <SectionHeader title="Delete account" />
      <Card>
        <Text style={typography.body}>
          This permanently deletes your products, movement history and login. It cannot be undone.
        </Text>
        <View style={{ height: spacing.md }} />
        <Button label="Delete my account" icon="trash-can-outline" variant="danger" onPress={confirmDelete} loading={deleting} />
      </Card>
    </Screen>
  );
}
