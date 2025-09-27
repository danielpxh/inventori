import React, { createContext, useState, useEffect } from "react";
import { InventoryItem } from "../types";
import {
  getItems,
  addItemDb,
  updateItemDb,
  deleteItemDb,
} from "../services/itemService";

interface InventoryContextProps {
  items: InventoryItem[];
  addItem: (item: InventoryItem) => void;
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
  const [items, setItems] = useState<InventoryItem[]>([]);

  useEffect(() => {
    getItems().then(setItems);
  }, []);

  const addItem = (item: InventoryItem) => {
    addItemDb(item).then((id) => setItems([...items, { ...item, id }]));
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
