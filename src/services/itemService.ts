import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
} from "firebase/firestore";
import { InventoryItem } from "../types";

const inventoryRef = collection(db, "items");

export const getItems = async (ownerId: string): Promise<InventoryItem[]> => {
  const ownerQuery = query(inventoryRef, where("ownerId", "==", ownerId));
  const snapshot = await getDocs(ownerQuery);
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
  const itemDoc = doc(db, "items", id);
  await updateDoc(itemDoc, data);
};

export const deleteItemDb = async (id: string) => {
  const itemDoc = doc(db, "items", id);
  await deleteDoc(itemDoc);
};
