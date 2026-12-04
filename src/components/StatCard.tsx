// src/components/StatCard.tsx
import React from "react";
import { View, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface Props {
  label: string;
  value: string | number;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  tone?: "teal" | "amber" | "red" | "slate";
}

const tones = {
  teal: { bg: "bg-teal-50", icon: "#0D9488", text: "text-teal-700" },
  amber: { bg: "bg-amber-50", icon: "#B45309", text: "text-amber-700" },
  red: { bg: "bg-red-50", icon: "#B91C1C", text: "text-red-700" },
  slate: { bg: "bg-slate-100", icon: "#475569", text: "text-slate-700" },
};

export default function StatCard({ label, value, icon, tone = "teal" }: Props) {
  const t = tones[tone];
  return (
    <View className={`flex-1 m-1 p-4 rounded-2xl ${t.bg}`}>
      <MaterialCommunityIcons name={icon} size={24} color={t.icon} />
      <Text className={`text-2xl font-bold mt-2 ${t.text}`}>{value}</Text>
      <Text className="text-xs text-gray-600 mt-0.5">{label}</Text>
    </View>
  );
}
