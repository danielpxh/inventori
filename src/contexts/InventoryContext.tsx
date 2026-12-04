import React, { createContext, useState, useEffect, useContext } from "react";
import { InventoryItem } from "../types";
import {
  getItems,
  addItemDb,
  updateItemDb,
  deleteItemDb,
} from "../services/itemService";
import { AuthContext } from "./AuthContext";

type NewItem = Omit<InventoryItem, "ownerId">;

interface InventoryContextProps {
  items: InventoryItem[];
  addItem: (item: NewItem) => void;
  updateItem: (id: string, item: Partial<InventoryItem>) => void;
  deleteItem: (id: string) => void;
}

export const InventoryContext = createContext<InventoryContextProps>(
  {} as InventoryContextProps
);

export const InventoryProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { user } = useContext(AuthContext);
  const [items, setItems] = useState<InventoryItem[]>([]);

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    getItems(user.uid).then(setItems);
  }, [user]);

  const addItem = (item: NewItem) => {
    if (!user) return;
    const ownedItem: InventoryItem = { ...item, ownerId: user.uid };
    addItemDb(ownedItem).then((id) => setItems([...items, { ...ownedItem, id }]));
  };

  const updateItem = (id: string, data: Partial<InventoryItem>) => {
    updateItemDb(id, data).then(() => {
      setItems(items.map((i) => (i.id === id ? { ...i, ...data } : i)));
    });
  };

  const deleteItem = (id: string) => {
    deleteItemDb(id).then(() => {
      setItems(items.filter((i) => i.id !== id));
    });
  };

  return (
    <InventoryContext.Provider
      value={{ items, addItem, updateItem, deleteItem }}
    >
      {children}
    </InventoryContext.Provider>
  );
};
