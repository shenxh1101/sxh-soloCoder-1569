export interface Ingredient {
  id: string;
  name: string;
  unit: string;
  price: number;
  stock: number;
  safetyStock: number;
}

export interface Product {
  id: string;
  name: string;
  emoji: string;
  salePrice: number;
}

export interface RecipeItem {
  id: string;
  productId: string;
  ingredientId: string;
  quantity: number;
}

export interface DailyPlan {
  id: string;
  date: string;
  productId: string;
  planQuantity: number;
  actualQuantity: number;
  isConfirmed: boolean;
}

export interface WasteRecord {
  id: string;
  date: string;
  productId: string;
  quantity: number;
  reason: string;
  unitCost: number;
}

export type WasteReason = "未售出" | "过期" | "损坏" | "其他";
