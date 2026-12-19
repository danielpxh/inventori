// Privacy Policy and Terms of Service. DRAFT TEMPLATE: have a lawyer review
// and replace the bracketed placeholders before publishing.
import React, { useState } from "react";
import { View, Text } from "react-native";
import { Card, Header, Screen, Segmented } from "../components/ui";
import { spacing } from "../theme";
import { useTheme } from "../theme/useTheme";

type DocKey = "privacy" | "terms";

const SECTIONS: Record<DocKey, { title: string; updated: string; body: { h: string; p: string }[] }> = {
  privacy: {
    title: "Privacy Policy",
    updated: "Last updated: December 19, 2026",
    body: [
      { h: "1. Who we are", p: "Inventori is an inventory management app operated by Inventori Demo Co. (support@inventori.com). This policy explains what personal data we collect when you use Inventori and why." },
      { h: "2. Data we collect", p: "Account data: email address, first and last name, and a password hash managed by Firebase Authentication. Inventory data: products, SKUs, barcodes, quantities, prices, suppliers, locations and notes you enter. Activity data: stock movements, timestamps and the reasons you record. Device data: camera access is used only to read barcodes and is not stored or uploaded." },
      { h: "3. How we use data", p: "To sign you in, keep your inventory in sync across your devices, show reports and alerts, and secure the service. We do not sell your data and we do not use it for advertising." },
      { h: "4. Where data is stored", p: "Data is stored in Google Cloud Firestore and Firebase Authentication in the region configured for the Inventori Demo Firebase project. Your data is private to your account: Firestore security rules allow each user to read and write only their own items and transactions." },
      { h: "5. Service providers", p: "We rely on Google Firebase for authentication, database and hosting. Their handling of data is described in Google's privacy policy." },
      { h: "6. Retention and deletion", p: "We keep your data while your account is active. You can edit or delete products at any time. To request full account deletion, contact support@inventori.com; we will delete your account and associated data within 30 days." },
      { h: "7. Your rights", p: "Depending on where you live (for example under the GDPR or Malaysia's PDPA), you may have rights to access, correct, export or delete your personal data, and to object to or restrict some processing. Use the Export option in Reports or contact us to exercise these rights." },
      { h: "8. Security", p: "Passwords are never stored in plain text. Connections use HTTPS/TLS. No system is perfectly secure, so please use a strong, unique password." },
      { h: "9. Children", p: "Inventori is a business tool and is not directed at children under 16." },
      { h: "10. Changes", p: "We may update this policy. Material changes will be announced in the app before they take effect." },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "Last updated: December 19, 2026",
    body: [
      { h: "1. Agreement", p: "By creating an account or using Inventori you agree to these Terms. If you do not agree, do not use the app." },
      { h: "2. Your account", p: "You are responsible for keeping your password confidential and for all activity under your account. Tell us at support@inventori.com if you suspect unauthorised access." },
      { h: "3. Your content", p: "You own the inventory data you enter. You grant us only the rights needed to store, back up and display it to you." },
      { h: "4. Acceptable use", p: "Do not misuse the service, attempt to access other users' data, reverse-engineer the app, or use it for unlawful purposes." },
      { h: "5. Stock figures are your responsibility", p: "Inventori helps you track stock, but counts, prices, reports and reorder suggestions are only as accurate as the data you enter. Verify important figures before making financial or purchasing decisions." },
      { h: "6. Availability", p: "We aim to keep Inventori available but do not guarantee uninterrupted service. We may change, suspend or discontinue features with reasonable notice." },
      { h: "7. Disclaimer", p: "The service is provided \"as is\" without warranties of any kind, to the extent permitted by law." },
      { h: "8. Limitation of liability", p: "To the extent permitted by law, Inventori Demo Co. is not liable for indirect or consequential losses, including lost profits or stock-related losses." },
      { h: "9. Termination", p: "You may stop using Inventori at any time. We may suspend accounts that breach these Terms." },
      { h: "10. Governing law", p: "These Terms are governed by the laws of the State of Demo." },
      { h: "11. Contact", p: "Questions about these Terms: support@inventori.com." },
    ],
  },
};

export default function LegalScreen({ navigation, route }: any) {
  const { colors, typography } = useTheme();
  const initial: DocKey = route?.params?.doc === "terms" ? "terms" : "privacy";
  const [doc, setDoc] = useState<DocKey>(initial);
  const d = SECTIONS[doc];

  return (
    <Screen scroll>
      <Header title={d.title} subtitle={d.updated} onBack={() => navigation.goBack()} />
      <View style={{ marginBottom: spacing.lg }}>
        <Segmented
          options={[
            { value: "privacy", label: "Privacy Policy", icon: "shield-lock-outline" },
            { value: "terms", label: "Terms of Service", icon: "file-document-outline" },
          ]}
          value={doc}
          onChange={setDoc}
        />
      </View>
      <Card>
        <Text style={[typography.caption, { marginBottom: spacing.md, fontStyle: "italic" }]}>
          Draft template. Replace the bracketed placeholders and have it reviewed by a qualified lawyer before publishing.
        </Text>
        {d.body.map((s) => (
          <View key={s.h} style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.heading, { marginBottom: 6 }]}>{s.h}</Text>
            <Text style={[typography.body, { lineHeight: 22, color: typography.body.color }]}>{s.p}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
