// Create, edit or duplicate a product. Sectioned form with inline validation.
import React, { useContext, useMemo, useState } from "react";
import { View, Text, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from "react-native";
import { InventoryContext } from "../contexts/InventoryContext";
import { useSettings } from "../contexts/SettingsContext";
import { Button, Card, Chip, Field, Header, Screen, Segmented } from "../components/ui";
import { Palette, radius, spacing } from "../theme";
import { useTheme } from "../theme/useTheme";
import { InventoryItem, UNIT_OPTIONS } from "../types";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { formatNumber } from "../utils/format";
import { toTitleCase } from "../utils/validators";

type FormState = {
  name: string;
  sku: string;
  barcode: string;
  category: string;
  supplier: string;
  unit: string;
  location: string;
  quantity: string;
  minStock: string;
  price: string;
  cost: string;
  notes: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

const emptyForm: FormState = {
  name: "",
  sku: "",
  barcode: "",
  category: "",
  supplier: "",
  unit: "pcs",
  location: "",
  quantity: "0",
  minStock: "0",
  price: "0",
  cost: "0",
  notes: "",
};

const fromItem = (i: InventoryItem): FormState => ({
  name: i.name,
  sku: i.sku,
  barcode: i.barcode,
  category: i.category ?? "",
  supplier: i.supplier ?? "",
  unit: i.unit ?? "pcs",
  location: i.location ?? "",
  quantity: String(i.quantity),
  minStock: String(i.minStock),
  price: String(i.price),
  cost: String(i.cost),
  notes: i.notes ?? "",
});

const toNumber = (v: string) => (v.trim() === "" ? 0 : Number(v));

export default function AddEditItemScreen({ route, navigation }: any) {
  const { colors, typography } = useTheme();
  const { id, barcode, duplicateOf } = route.params || {};
  const { getItemById, addItem, updateItem, categories, suppliers, barcodeInUse } = useContext(InventoryContext);
  const { baseCode } = useSettings(); // prices are entered in the base currency (USD)

  const existing = id ? getItemById(id) : undefined;
  const source = duplicateOf ? getItemById(duplicateOf) : undefined;

  const [form, setForm] = useState<FormState>(() => {
    if (existing) return fromItem(existing);
    if (source) return { ...fromItem(source), barcode: "", sku: source.sku ? `${source.sku}-COPY` : "", quantity: "0", name: `${source.name} (copy)` };
    return { ...emptyForm, barcode: barcode ?? "" };
  });
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const isEdit = !!id;
  const set = (key: keyof FormState) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const margin = useMemo(() => {
    const p = toNumber(form.price);
    const c = toNumber(form.cost);
    if (!p || Number.isNaN(p)) return null;
    return ((p - c) / p) * 100;
  }, [form.price, form.cost]);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!form.name.trim()) e.name = "Give the product a name.";
    if (!form.sku.trim()) e.sku = "SKU is required.";
    if (!form.barcode.trim()) e.barcode = "Barcode is required.";
    else if (barcodeInUse(form.barcode.trim(), id)) e.barcode = "Another product already uses this barcode.";
    const numeric: (keyof FormState)[] = ["quantity", "minStock", "price", "cost"];
    for (const k of numeric) {
      const v = form[k].trim();
      if (v !== "" && (Number.isNaN(Number(v)) || Number(v) < 0)) e[k] = "Enter a number, 0 or more.";
    }
    return e;
  };

  const handleSave = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    const payload = {
      name: toTitleCase(form.name),
      sku: form.sku.trim(),
      barcode: form.barcode.trim(),
      category: toTitleCase(form.category),
      supplier: toTitleCase(form.supplier),
      unit: form.unit,
      location: toTitleCase(form.location),
      quantity: toNumber(form.quantity),
      minStock: toNumber(form.minStock),
      price: toNumber(form.price),
      cost: toNumber(form.cost),
      notes: form.notes.trim(),
    };

    try {
      setSaving(true);
      if (isEdit) {
        await updateItem(id, payload);
      } else {
        const now = new Date().toISOString();
        await addItem({ ...payload, createdAt: now, lastUpdated: now });
      }
      navigation.goBack();
    } catch (err: any) {
      setSaving(false);
      Alert.alert("Couldn't save", err?.message ?? "Please try again.");
    }
  };

  const title = isEdit ? "Edit product" : source ? "Duplicate product" : "New product";

  return (
    <Screen>
      <Header title={title} subtitle={isEdit ? existing?.name : "Fill in the details below"} onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxl * 2 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <FormSection icon="information-outline" title="Basics">
            <Field label="Product name *" placeholder="e.g. USB-C Cable 1m" value={form.name} onChangeText={set("name")} error={errors.name} />
            <View style={{ flexDirection: "row" }}>
              <View style={{ flex: 1, marginRight: spacing.sm }}>
                <Field label="SKU *" placeholder="CAB-USBC-1M" autoCapitalize="characters" value={form.sku} onChangeText={set("sku")} error={errors.sku} />
              </View>
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <Field
                  label="Barcode *"
                  placeholder="EAN / QR"
                  value={form.barcode}
                  onChangeText={set("barcode")}
                  error={errors.barcode}
                  keyboardType="default"
                  right={
                    <TouchableOpacity onPress={() => navigation.navigate("Scanner")} hitSlop={8}>
                      <MaterialCommunityIcons name="barcode-scan" size={20} color={colors.primary} />
                    </TouchableOpacity>
                  }
                />
              </View>
            </View>

            <Field label="Category" placeholder="e.g. Electronics" value={form.category} onChangeText={set("category")} />
            <SuggestRow items={categories} onPick={set("category")} />

            <Field label="Supplier" placeholder="e.g. Acme Trading" value={form.supplier} onChangeText={set("supplier")} />
            <SuggestRow items={suppliers} onPick={set("supplier")} />
          </FormSection>

          <FormSection icon="cube-outline" title="Stock">
            <Text style={fieldLabelStyle(colors)}>Unit of measure</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: spacing.md }}>
              {UNIT_OPTIONS.map((u) => (
                <Chip key={u} label={u} active={form.unit === u} onPress={() => set("unit")(u)} />
              ))}
            </View>
            <View style={{ flexDirection: "row" }}>
              <View style={{ flex: 1, marginRight: spacing.sm }}>
                <Field label={isEdit ? "Quantity on hand" : "Opening quantity"} keyboardType="decimal-pad" value={form.quantity} onChangeText={set("quantity")} error={errors.quantity} />
              </View>
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <Field label="Min stock" hint="Alert below this" keyboardType="decimal-pad" value={form.minStock} onChangeText={set("minStock")} error={errors.minStock} />
              </View>
            </View>
            <Field label="Storage location" icon="map-marker-outline" placeholder="e.g. Warehouse A · Shelf 3" value={form.location} onChangeText={set("location")} />
          </FormSection>

          <FormSection icon="cash-multiple" title="Pricing">
            <View style={{ flexDirection: "row" }}>
              <View style={{ flex: 1, marginRight: spacing.sm }}>
                <Field label={`Selling price (${baseCode})`} keyboardType="decimal-pad" value={form.price} onChangeText={set("price")} error={errors.price} />
              </View>
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <Field label={`Unit cost (${baseCode})`} keyboardType="decimal-pad" value={form.cost} onChangeText={set("cost")} error={errors.cost} />
              </View>
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border }}>
              <View>
                <Text style={typography.caption}>Price</Text>
                <Text style={{ fontWeight: "700", color: colors.text }}>${formatNumber(toNumber(form.price))}</Text>
              </View>
              <View>
                <Text style={typography.caption}>Cost</Text>
                <Text style={{ fontWeight: "700", color: colors.text }}>${formatNumber(toNumber(form.cost))}</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={typography.caption}>Margin</Text>
                <Text style={{ fontWeight: "700", color: margin !== null && margin >= 0 ? colors.success : colors.danger }}>
                  {margin === null ? "—" : `${margin.toFixed(1)}%`}
                </Text>
              </View>
            </View>
          </FormSection>

          <FormSection icon="note-text-outline" title="Notes">
            <Field label="Notes" placeholder="Anything the team should know" value={form.notes} onChangeText={set("notes")} multiline />
          </FormSection>

          <Button label={isEdit ? "Save changes" : "Create product"} icon="check" onPress={handleSave} loading={saving} />
          <Button label="Cancel" variant="ghost" onPress={() => navigation.goBack()} style={{ marginTop: spacing.sm }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const fieldLabelStyle = (colors: Palette) => ({ fontSize: 13, fontWeight: "600" as const, color: colors.textSecondary, marginBottom: 6 });

function FormSection({ icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  const { colors, typography } = useTheme();
  return (
    <Card style={{ marginBottom: spacing.md }}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: spacing.md }}>
        <MaterialCommunityIcons name={icon} size={18} color={colors.primary} />
        <Text style={{ fontWeight: "700", fontSize: 15, color: colors.text, marginLeft: 8 }}>{title}</Text>
      </View>
      {children}
    </Card>
  );
}

/** Tappable suggestions drawn from values already used in the inventory. */
function SuggestRow({ items, onPick }: { items: string[]; onPick: (v: string) => void }) {
  if (items.length === 0) return null;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: -spacing.xs, marginBottom: spacing.md }}>
      {items.slice(0, 8).map((s) => (
        <Chip key={s} label={s} onPress={() => onPick(s)} />
      ))}
    </View>
  );
}
