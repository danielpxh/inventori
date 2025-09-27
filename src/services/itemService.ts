import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { InventoryItem } from "../types";

const inventoryRef = collection(db, "items");

export const getItems = async (): Promise<InventoryItem[]> => {
  const snapshot = await getDocs(inventoryRef);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as InventoryItem[];
};

export const addItemDb = async (item: InventoryItem): Promise<string> => {
  const docRef = await addDoc(inventoryRef, item);
  return docRef.id;
};

export const updateItemDb = async (
  id: string,
  data: Partial<InventoryItem>
) => {
  const itemDoc = doc(db, "inventory", id);
  await updateDoc(itemDoc, data);
};

export const deleteItemDb = async (id: string) => {
  const itemDoc = doc(db, "inventory", id);
  await deleteDoc(itemDoc);
};
