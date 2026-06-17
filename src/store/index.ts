import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Ingredient,
  Product,
  RecipeItem,
  DailyPlan,
  WasteRecord,
} from "@/types";

const genId = () => Math.random().toString(36).slice(2, 10);

const todayStr = () => new Date().toISOString().slice(0, 10);

const initialIngredients: Ingredient[] = [
  { id: "ing-1", name: "高筋面粉", unit: "kg", price: 6.5, stock: 25, safetyStock: 5 },
  { id: "ing-2", name: "低筋面粉", unit: "kg", price: 7.0, stock: 15, safetyStock: 3 },
  { id: "ing-3", name: "白砂糖", unit: "kg", price: 5.8, stock: 10, safetyStock: 2 },
  { id: "ing-4", name: "黄油", unit: "kg", price: 45.0, stock: 5, safetyStock: 1 },
  { id: "ing-5", name: "鸡蛋", unit: "个", price: 1.2, stock: 60, safetyStock: 15 },
  { id: "ing-6", name: "牛奶", unit: "L", price: 12.0, stock: 8, safetyStock: 2 },
  { id: "ing-7", name: "淡奶油", unit: "L", price: 38.0, stock: 3, safetyStock: 1 },
  { id: "ing-8", name: "酵母", unit: "kg", price: 35.0, stock: 1, safetyStock: 0.2 },
];

const initialProducts: Product[] = [
  { id: "prod-1", name: "牛角面包", emoji: "🥐", salePrice: 8.0 },
  { id: "prod-2", name: "纸杯蛋糕", emoji: "🧁", salePrice: 12.0 },
  { id: "prod-3", name: "吐司", emoji: "🍞", salePrice: 15.0 },
  { id: "prod-4", name: "蛋挞", emoji: "🥚", salePrice: 5.0 },
  { id: "prod-5", name: "曲奇饼干", emoji: "🍪", salePrice: 6.0 },
];

const initialRecipes: RecipeItem[] = [
  { id: genId(), productId: "prod-1", ingredientId: "ing-1", quantity: 0.08 },
  { id: genId(), productId: "prod-1", ingredientId: "ing-4", quantity: 0.03 },
  { id: genId(), productId: "prod-1", ingredientId: "ing-3", quantity: 0.01 },
  { id: genId(), productId: "prod-1", ingredientId: "ing-8", quantity: 0.002 },
  { id: genId(), productId: "prod-1", ingredientId: "ing-6", quantity: 0.03 },
  { id: genId(), productId: "prod-1", ingredientId: "ing-5", quantity: 0.1 },

  { id: genId(), productId: "prod-2", ingredientId: "ing-2", quantity: 0.04 },
  { id: genId(), productId: "prod-2", ingredientId: "ing-3", quantity: 0.03 },
  { id: genId(), productId: "prod-2", ingredientId: "ing-4", quantity: 0.02 },
  { id: genId(), productId: "prod-2", ingredientId: "ing-5", quantity: 0.5 },
  { id: genId(), productId: "prod-2", ingredientId: "ing-6", quantity: 0.02 },

  { id: genId(), productId: "prod-3", ingredientId: "ing-1", quantity: 0.25 },
  { id: genId(), productId: "prod-3", ingredientId: "ing-3", quantity: 0.03 },
  { id: genId(), productId: "prod-3", ingredientId: "ing-4", quantity: 0.025 },
  { id: genId(), productId: "prod-3", ingredientId: "ing-5", quantity: 0.3 },
  { id: genId(), productId: "prod-3", ingredientId: "ing-6", quantity: 0.1 },
  { id: genId(), productId: "prod-3", ingredientId: "ing-8", quantity: 0.005 },

  { id: genId(), productId: "prod-4", ingredientId: "ing-2", quantity: 0.01 },
  { id: genId(), productId: "prod-4", ingredientId: "ing-4", quantity: 0.01 },
  { id: genId(), productId: "prod-4", ingredientId: "ing-7", quantity: 0.05 },
  { id: genId(), productId: "prod-4", ingredientId: "ing-6", quantity: 0.03 },
  { id: genId(), productId: "prod-4", ingredientId: "ing-3", quantity: 0.015 },
  { id: genId(), productId: "prod-4", ingredientId: "ing-5", quantity: 0.25 },

  { id: genId(), productId: "prod-5", ingredientId: "ing-2", quantity: 0.02 },
  { id: genId(), productId: "prod-5", ingredientId: "ing-4", quantity: 0.015 },
  { id: genId(), productId: "prod-5", ingredientId: "ing-3", quantity: 0.01 },
  { id: genId(), productId: "prod-5", ingredientId: "ing-5", quantity: 0.08 },
];

const initialWasteHistory: WasteRecord[] = (() => {
  const records: WasteRecord[] = [];
  const now = new Date();
  for (let i = 1; i <= 14; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const day = d.getDay();
    const isWeekend = day === 0 || day === 6;
    initialProducts.forEach((p, idx) => {
      const base = isWeekend ? [3, 5, 2, 8, 6][idx] : [2, 3, 1, 5, 4][idx];
      const qty = Math.max(0, Math.round(base + (Math.random() * 4 - 2)));
      if (qty > 0) {
        records.push({
          id: genId(),
          date: dateStr,
          productId: p.id,
          quantity: qty,
          reason: ["未售出", "未售出", "过期", "损坏"][Math.floor(Math.random() * 4)],
          unitCost: 0,
        });
      }
    });
  }
  return records;
})();

interface BakeryState {
  ingredients: Ingredient[];
  products: Product[];
  recipes: RecipeItem[];
  dailyPlans: DailyPlan[];
  wasteRecords: WasteRecord[];

  getProductCost: (productId: string) => number;
  getProductRecipe: (productId: string) => (RecipeItem & { ingredient?: Ingredient })[];

  addProduct: (p: Omit<Product, "id">) => string;
  updateProduct: (id: string, p: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  setRecipe: (productId: string, items: { ingredientId: string; quantity: number }[]) => void;

  addIngredient: (i: Omit<Ingredient, "id">) => string;
  updateIngredient: (id: string, i: Partial<Ingredient>) => void;
  deleteIngredient: (id: string) => void;
  updateStock: (id: string, delta: number) => void;

  setDailyPlan: (date: string, productId: string, planQuantity: number) => void;
  getDailyPlan: (date: string) => DailyPlan[];
  getDailyIngredientDemand: (date: string) => { ingredient: Ingredient; demand: number; needPurchase: number }[];
  confirmProduction: (date: string) => void;

  addWasteRecord: (r: Omit<WasteRecord, "id">) => void;
  deleteWasteRecord: (id: string) => void;

  getMonthlyStats: (year: number, month: number) => {
    totalCost: number;
    totalWasteCost: number;
    wasteRate: number;
    totalRevenue: number;
    profit: number;
  };
  getWeeklyStats: () => {
    productStats: {
      productId: string;
      productName: string;
      emoji: string;
      planTotal: number;
      wasteTotal: number;
      wasteRate: number;
    }[];
  };
  getDailyTrend: (days: number) => {
    date: string;
    cost: number;
    waste: number;
    revenue: number;
  }[];
}

export const useBakeryStore = create<BakeryState>()(
  persist(
    (set, get) => ({
      ingredients: initialIngredients,
      products: initialProducts,
      recipes: initialRecipes,
      dailyPlans: [],
      wasteRecords: initialWasteHistory,

      getProductCost: (productId) => {
        const { recipes, ingredients } = get();
        let cost = 0;
        recipes
          .filter((r) => r.productId === productId)
          .forEach((r) => {
            const ing = ingredients.find((i) => i.id === r.ingredientId);
            if (ing) cost += r.quantity * ing.price;
          });
        return Math.round(cost * 100) / 100;
      },

      getProductRecipe: (productId) => {
        const { recipes, ingredients } = get();
        return recipes
          .filter((r) => r.productId === productId)
          .map((r) => ({
            ...r,
            ingredient: ingredients.find((i) => i.id === r.ingredientId),
          }));
      },

      addProduct: (p) => {
        const id = "prod-" + genId();
        set((s) => ({ products: [...s.products, { ...p, id }] }));
        return id;
      },
      updateProduct: (id, p) => {
        set((s) => ({
          products: s.products.map((x) => (x.id === id ? { ...x, ...p } : x)),
        }));
      },
      deleteProduct: (id) => {
        set((s) => ({
          products: s.products.filter((x) => x.id !== id),
          recipes: s.recipes.filter((r) => r.productId !== id),
          dailyPlans: s.dailyPlans.filter((d) => d.productId !== id),
          wasteRecords: s.wasteRecords.filter((w) => w.productId !== id),
        }));
      },

      setRecipe: (productId, items) => {
        set((s) => {
          const filtered = s.recipes.filter((r) => r.productId !== productId);
          const newItems = items.map((i) => ({
            id: genId(),
            productId,
            ingredientId: i.ingredientId,
            quantity: i.quantity,
          }));
          return { recipes: [...filtered, ...newItems] };
        });
      },

      addIngredient: (i) => {
        const id = "ing-" + genId();
        set((s) => ({ ingredients: [...s.ingredients, { ...i, id }] }));
        return id;
      },
      updateIngredient: (id, i) => {
        set((s) => ({
          ingredients: s.ingredients.map((x) => (x.id === id ? { ...x, ...i } : x)),
        }));
      },
      deleteIngredient: (id) => {
        set((s) => ({
          ingredients: s.ingredients.filter((x) => x.id !== id),
          recipes: s.recipes.filter((r) => r.ingredientId !== id),
        }));
      },
      updateStock: (id, delta) => {
        set((s) => ({
          ingredients: s.ingredients.map((x) =>
            x.id === id ? { ...x, stock: Math.max(0, x.stock + delta) } : x
          ),
        }));
      },

      setDailyPlan: (date, productId, planQuantity) => {
        set((s) => {
          const existing = s.dailyPlans.find(
            (d) => d.date === date && d.productId === productId
          );
          if (existing) {
            return {
              dailyPlans: s.dailyPlans.map((d) =>
                d.id === existing.id ? { ...d, planQuantity } : d
              ),
            };
          }
          return {
            dailyPlans: [
              ...s.dailyPlans,
              {
                id: genId(),
                date,
                productId,
                planQuantity,
                actualQuantity: 0,
              },
            ],
          };
        });
      },

      getDailyPlan: (date) => {
        return get().dailyPlans.filter((d) => d.date === date);
      },

      getDailyIngredientDemand: (date) => {
        const { dailyPlans, recipes, ingredients } = get();
        const plans = dailyPlans.filter((d) => d.date === date);
        const demandMap = new Map<string, number>();
        plans.forEach((p) => {
          recipes
            .filter((r) => r.productId === p.productId)
            .forEach((r) => {
              const curr = demandMap.get(r.ingredientId) || 0;
              demandMap.set(r.ingredientId, curr + r.quantity * p.planQuantity);
            });
        });
        return ingredients.map((ing) => {
          const demand = Math.round((demandMap.get(ing.id) || 0) * 1000) / 1000;
          const needPurchase = Math.max(
            0,
            Math.round((demand - ing.stock + ing.safetyStock) * 100) / 100
          );
          return { ingredient: ing, demand, needPurchase };
        });
      },

      confirmProduction: (date) => {
        const { dailyPlans, recipes, ingredients } = get();
        const plans = dailyPlans.filter((d) => d.date === date);
        const usageMap = new Map<string, number>();
        plans.forEach((p) => {
          recipes
            .filter((r) => r.productId === p.productId)
            .forEach((r) => {
              const curr = usageMap.get(r.ingredientId) || 0;
              usageMap.set(r.ingredientId, curr + r.quantity * p.planQuantity);
            });
        });
        set((s) => ({
          ingredients: s.ingredients.map((ing) => {
            const usage = usageMap.get(ing.id) || 0;
            return { ...ing, stock: Math.max(0, ing.stock - usage) };
          }),
          dailyPlans: s.dailyPlans.map((d) =>
            d.date === date ? { ...d, actualQuantity: d.planQuantity } : d
          ),
        }));
      },

      addWasteRecord: (r) => {
        set((s) => ({ wasteRecords: [...s.wasteRecords, { ...r, id: genId() }] }));
      },
      deleteWasteRecord: (id) => {
        set((s) => ({
          wasteRecords: s.wasteRecords.filter((w) => w.id !== id),
        }));
      },

      getMonthlyStats: (year, month) => {
        const { dailyPlans, wasteRecords, products, getProductCost } = get();
        const prefix = `${year}-${String(month).padStart(2, "0")}`;
        let totalCost = 0;
        let totalWasteCost = 0;
        let totalRevenue = 0;

        dailyPlans
          .filter((d) => d.date.startsWith(prefix))
          .forEach((d) => {
            const cost = getProductCost(d.productId);
            const p = products.find((x) => x.id === d.productId);
            totalCost += cost * d.actualQuantity;
            if (p) totalRevenue += p.salePrice * (d.actualQuantity - 0);
          });

        wasteRecords
          .filter((w) => w.date.startsWith(prefix))
          .forEach((w) => {
            const cost = getProductCost(w.productId);
            totalWasteCost += cost * w.quantity;
          });

        totalCost += totalWasteCost;
        const wasteRate = totalCost > 0 ? (totalWasteCost / totalCost) * 100 : 0;

        return {
          totalCost: Math.round(totalCost * 100) / 100,
          totalWasteCost: Math.round(totalWasteCost * 100) / 100,
          wasteRate: Math.round(wasteRate * 10) / 10,
          totalRevenue: Math.round(totalRevenue * 100) / 100,
          profit: Math.round((totalRevenue - totalCost) * 100) / 100,
        };
      },

      getWeeklyStats: () => {
        const { dailyPlans, wasteRecords, products, getProductCost } = get();
        const now = new Date();
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - 6);
        const startStr = weekStart.toISOString().slice(0, 10);

        const productStats = products.map((p) => {
          let planTotal = 0;
          let wasteTotal = 0;

          dailyPlans
            .filter((d) => d.productId === p.id && d.date >= startStr)
            .forEach((d) => (planTotal += d.actualQuantity || d.planQuantity));

          wasteRecords
            .filter((w) => w.productId === p.id && w.date >= startStr)
            .forEach((w) => (wasteTotal += w.quantity));

          const wasteRate = planTotal > 0 ? (wasteTotal / planTotal) * 100 : 0;
          void getProductCost;

          return {
            productId: p.id,
            productName: p.name,
            emoji: p.emoji,
            planTotal,
            wasteTotal,
            wasteRate: Math.round(wasteRate * 10) / 10,
          };
        });
        return { productStats };
      },

      getDailyTrend: (days) => {
        const { dailyPlans, wasteRecords, products, getProductCost } = get();
        const now = new Date();
        const result: { date: string; cost: number; waste: number; revenue: number }[] = [];

        for (let i = days - 1; i >= 0; i--) {
          const d = new Date(now);
          d.setDate(d.getDate() - i);
          const dateStr = d.toISOString().slice(0, 10);
          let cost = 0;
          let waste = 0;
          let revenue = 0;

          dailyPlans
            .filter((dp) => dp.date === dateStr)
            .forEach((dp) => {
              const c = getProductCost(dp.productId);
              const qty = dp.actualQuantity || dp.planQuantity;
              cost += c * qty;
              const p = products.find((x) => x.id === dp.productId);
              if (p) revenue += p.salePrice * qty;
            });

          wasteRecords
            .filter((w) => w.date === dateStr)
            .forEach((w) => {
              const c = getProductCost(w.productId);
              waste += c * w.quantity;
            });

          result.push({
            date: dateStr.slice(5),
            cost: Math.round((cost + waste) * 100) / 100,
            waste: Math.round(waste * 100) / 100,
            revenue: Math.round(revenue * 100) / 100,
          });
        }
        return result;
      },
    }),
    { name: "bakery-store" }
  )
);

export { todayStr };
