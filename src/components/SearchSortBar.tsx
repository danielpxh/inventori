// Search, status filter, category filter and sort controls for the inventory list.
import React, { useContext, useState } from "react";
import { View, TextInput, TouchableOpacity, Text, ScrollView, Modal, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { InventoryContext } from "../contexts/InventoryContext";
import { SortKey } from "../types";
import { Chip, IconButton } from "./ui";
import { radius, shadow, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "quantity", label: "Quantity" },
  { key: "value", label: "Stock value" },
  { key: "updated", label: "Last updated" },
];

export default function SearchSortBar({ count }: { count: number }) {
  const { colors, typography } = useTheme();
  const {
    search,
    setSearch,
    sortKey,
    setSortKey,
    sortDirection,
    setSortDirection,
    categories,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    stats,
  } = useContext(InventoryContext);
  const [sortOpen, setSortOpen] = useState(false);

  const currentSort = SORT_OPTIONS.find((o) => o.key === sortKey)?.label ?? "Name";

  return (
    <View style={{ marginBottom: spacing.sm }}>
      {/* Search + sort button */}
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            paddingHorizontal: 12,
            height: 46,
          }}
        >
          <MaterialCommunityIcons name="magnify" size={20} color={colors.faint} />
          <TextInput
            placeholder="Search name, SKU, barcode, supplier…"
            placeholderTextColor={colors.faint}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            style={{ flex: 1, marginLeft: 8, fontSize: 15, color: colors.text }}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")} hitSlop={8}>
              <MaterialCommunityIcons name="close-circle" size={18} color={colors.faint} />
            </TouchableOpacity>
          )}
        </View>
        <View style={{ marginLeft: spacing.sm }}>
          <IconButton
            icon={sortDirection === "asc" ? "sort-ascending" : "sort-descending"}
            onPress={() => setSortOpen(true)}
            accessibilityLabel="Sort"
          />
        </View>
      </View>

      {/* Status chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.md }} contentContainerStyle={{ paddingRight: spacing.lg }}>
        <Chip label={`All · ${stats.totalItems}`} active={statusFilter === "all"} onPress={() => setStatusFilter("all")} />
        <Chip
          label={`Low · ${stats.lowStockCount}`}
          icon="alert-circle-outline"
          tone="warning"
          active={statusFilter === "low"}
          onPress={() => setStatusFilter(statusFilter === "low" ? "all" : "low")}
        />
        <Chip
          label={`Out · ${stats.outOfStockCount}`}
          icon="close-circle-outline"
          tone="danger"
          active={statusFilter === "out"}
          onPress={() => setStatusFilter(statusFilter === "out" ? "all" : "out")}
        />
      </ScrollView>

      {/* Category chips */}
      {categories.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.sm }} contentContainerStyle={{ paddingRight: spacing.lg }}>
          <Chip label="Any category" active={categoryFilter === null} onPress={() => setCategoryFilter(null)} />
          {categories.map((cat) => (
            <Chip key={cat} label={cat} active={categoryFilter === cat} onPress={() => setCategoryFilter(categoryFilter === cat ? null : cat)} />
          ))}
        </ScrollView>
      )}

      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: spacing.sm }}>
        <Text style={typography.caption}>
          {count} {count === 1 ? "product" : "products"}
        </Text>
        <Text style={typography.caption}>Sorted by {currentSort.toLowerCase()}</Text>
      </View>

      {/* Sort sheet */}
      <Modal visible={sortOpen} transparent animationType="fade" onRequestClose={() => setSortOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(15,23,42,0.35)", justifyContent: "flex-end" }} onPress={() => setSortOpen(false)}>
          <Pressable style={{ backgroundColor: colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: spacing.xl, ...shadow }}>
            <Text style={[typography.title, { marginBottom: spacing.md }]}>Sort by</Text>
            {SORT_OPTIONS.map((o) => {
              const active = sortKey === o.key;
              return (
                <TouchableOpacity
                  key={o.key}
                  onPress={() => {
                    setSortKey(o.key);
                    setSortOpen(false);
                  }}
                  style={{ flexDirection: "row", alignItems: "center", paddingVertical: 14 }}
                >
                  <Text style={{ flex: 1, fontSize: 16, fontWeight: active ? "700" : "500", color: active ? colors.primary : colors.text }}>
                    {o.label}
                  </Text>
                  {active && <MaterialCommunityIcons name="check" size={20} color={colors.primary} />}
                </TouchableOpacity>
              );
            })}
            <View style={{ flexDirection: "row", marginTop: spacing.md }}>
              <Chip label="Ascending" active={sortDirection === "asc"} onPress={() => setSortDirection("asc")} />
              <Chip label="Descending" active={sortDirection === "desc"} onPress={() => setSortDirection("desc")} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

