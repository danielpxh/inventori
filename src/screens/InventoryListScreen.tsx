// Inventory: searchable, filterable list of every product.
import React, { useContext } from "react";
import { FlatList, ActivityIndicator, View, Text, Alert, Share } from "react-native";
import { InventoryContext } from "../contexts/InventoryContext";
import ItemCard from "../components/ItemCard";
import SearchSortBar from "../components/SearchSortBar";
import { EmptyState, Header, IconButton, Screen, Card } from "../components/ui";
import { spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { itemsToCsv } from "../utils/format";

export default function InventoryListScreen({ navigation }: any) {
  const { colors, typography } = useTheme();
  const { items, visibleItems, loading, error, search, categoryFilter, statusFilter, setSearch, setCategoryFilter, setStatusFilter, canEdit } = useContext(InventoryContext);

  const filtersActive = search.trim() !== "" || categoryFilter !== null || statusFilter !== "all";

  const handleExport = async () => {
    if (items.length === 0) {
      Alert.alert("Nothing to export", "Add some products first.");
      return;
    }
    try {
      await Share.share({ title: "inventory.csv", message: itemsToCsv(items) });
    } catch {
      Alert.alert("Export failed", "Could not share the CSV.");
    }
  };

  return (
    <Screen>
      <Header
        brand
        title="Inventory"
        subtitle={`${items.length} total products`}
        right={
          <View style={{ flexDirection: "row" }}>
            <IconButton icon="export-variant" onPress={handleExport} accessibilityLabel="Export CSV" />
            <View style={{ width: spacing.sm }} />
            {canEdit && <IconButton icon="plus" variant="primary" onPress={() => navigation.navigate("AddEditItem", {})} accessibilityLabel="Add product" />}
          </View>
        }
      />

      <View style={{ flex: 1 }}>
        {error && (
          <Card style={{ backgroundColor: colors.dangerSoft, borderColor: colors.dangerSoft, marginBottom: spacing.md, padding: spacing.md }}>
            <Text style={{ color: colors.danger }}>{error}</Text>
          </Card>
        )}

        {loading ? (
          <View style={{ flex: 1, justifyContent: "center" }}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={visibleItems}
            keyExtractor={(item) => item.id!}
            ListHeaderComponent={<SearchSortBar count={visibleItems.length} />}
            ListEmptyComponent={
              items.length === 0 ? (
                <EmptyState
                  icon="package-variant-closed"
                  title="No products yet"
                  message="Add your first product manually or scan its barcode."
                  action={{ label: "Add product", icon: "plus", onPress: () => navigation.navigate("AddEditItem", {}) }}
                />
              ) : (
                <EmptyState
                  icon="filter-remove-outline"
                  title="No matches"
                  message="Try a different search or clear your filters."
                  action={
                    filtersActive
                      ? {
                          label: "Clear filters",
                          icon: "filter-off-outline",
                          onPress: () => {
                            setSearch("");
                            setCategoryFilter(null);
                            setStatusFilter("all");
                          },
                        }
                      : undefined
                  }
                />
              )
            }
            renderItem={({ item }) => (
              <ItemCard item={item} onPress={() => navigation.navigate("ItemDetail", { id: item.id })} />
            )}
            contentContainerStyle={{ paddingBottom: spacing.xxl * 2 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          />
        )}
      </View>
    </Screen>
  );
}

