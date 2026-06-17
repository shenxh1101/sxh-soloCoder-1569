import { useState } from "react";
import { Plus, Pencil, Trash2, X, ChefHat, DollarSign } from "lucide-react";
import { useBakeryStore } from "@/store";
import { cn } from "@/lib/utils";

type ProductFormData = {
  id?: string;
  name: string;
  emoji: string;
  salePrice: string;
  recipeItems: { ingredientId: string; quantity: string }[];
};

const EMOJI_OPTIONS = ["🥐", "🍞", "🧁", "🥖", "🥨", "🥚", "🍪", "🥧", "🍩", "🎂", "🥯", "🧀"];

export default function Recipes() {
  const {
    products,
    ingredients,
    getProductCost,
    getProductRecipe,
    addProduct,
    updateProduct,
    deleteProduct,
    setRecipe,
  } = useBakeryStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormData>({
    name: "",
    emoji: "🥐",
    salePrice: "",
    recipeItems: [],
  });

  const openAddModal = () => {
    setForm({
      name: "",
      emoji: "🥐",
      salePrice: "",
      recipeItems: ingredients.map((i) => ({ ingredientId: i.id, quantity: "" })),
    });
    setModalOpen(true);
  };

  const openEditModal = (productId: string) => {
    const p = products.find((x) => x.id === productId);
    if (!p) return;
    const existingRecipe = getProductRecipe(productId);
    const recipeItems = ingredients.map((ing) => {
      const found = existingRecipe.find((r) => r.ingredientId === ing.id);
      return { ingredientId: ing.id, quantity: found ? found.quantity.toString() : "" };
    });
    setForm({
      id: p.id,
      name: p.name,
      emoji: p.emoji,
      salePrice: p.salePrice.toString(),
      recipeItems,
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.salePrice) return;
    const validRecipe = form.recipeItems
      .filter((r) => r.quantity && parseFloat(r.quantity) > 0)
      .map((r) => ({ ingredientId: r.ingredientId, quantity: parseFloat(r.quantity) }));

    let productId = form.id;
    if (productId) {
      updateProduct(productId, {
        name: form.name,
        emoji: form.emoji,
        salePrice: parseFloat(form.salePrice),
      });
    } else {
      productId = addProduct({
        name: form.name,
        emoji: form.emoji,
        salePrice: parseFloat(form.salePrice),
      });
    }
    setRecipe(productId, validRecipe);
    setModalOpen(false);
  };

  const addEmptyIngredient = () => {
    if (ingredients.length === 0) return;
    setForm((f) => ({
      ...f,
      recipeItems: [...f.recipeItems, { ingredientId: ingredients[0].id, quantity: "" }],
    }));
  };

  const removeIngredientRow = (idx: number) => {
    setForm((f) => ({
      ...f,
      recipeItems: f.recipeItems.filter((_, i) => i !== idx),
    }));
  };

  const estimatedCost = form.recipeItems.reduce((sum, r) => {
    const ing = ingredients.find((i) => i.id === r.ingredientId);
    const qty = parseFloat(r.quantity) || 0;
    return sum + (ing ? ing.price * qty : 0);
  }, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-caramel-900">产品配方管理</h3>
          <p className="text-sm text-caramel-500 mt-1">
            配置每种产品的原料配方，系统自动计算成本
          </p>
        </div>
        <button onClick={openAddModal} className="btn-primary">
          <Plus className="w-4 h-4" />
          新增产品
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {products.map((p) => {
          const cost = getProductCost(p.id);
          const recipe = getProductRecipe(p.id);
          const profit = p.salePrice - cost;
          const margin = p.salePrice > 0 ? (profit / p.salePrice) * 100 : 0;
          return (
            <div key={p.id} className="card group relative overflow-hidden animate-slide-up">
              <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-br from-wheat-400/30 to-caramel-200/30 rounded-full -translate-y-12 translate-x-12" />
              <div className="relative">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cream-100 to-wheat-400/40 flex items-center justify-center text-3xl shadow-sm">
                      {p.emoji}
                    </div>
                    <div>
                      <h4 className="font-bold text-caramel-900 text-lg">{p.name}</h4>
                      <div className="flex items-center gap-1 mt-0.5">
                        <DollarSign className="w-3.5 h-3.5 text-caramel-500" />
                        <span className="text-sm font-semibold text-caramel-700">
                          ¥{p.salePrice.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEditModal(p.id)}
                      className="p-2 rounded-xl hover:bg-caramel-50 text-caramel-600 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`确定删除「${p.name}」吗？`)) deleteProduct(p.id);
                      }}
                      className="p-2 rounded-xl hover:bg-tomato-50 text-tomato-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4 p-3 rounded-xl bg-gradient-to-br from-cream-50 to-white border border-caramel-100">
                  <div className="text-center">
                    <p className="text-xs text-caramel-500 mb-1">单位成本</p>
                    <p className="font-bold text-caramel-800">¥{cost.toFixed(2)}</p>
                  </div>
                  <div className="text-center border-x border-caramel-100">
                    <p className="text-xs text-caramel-500 mb-1">毛利</p>
                    <p className="font-bold text-matcha-600">¥{profit.toFixed(2)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-caramel-500 mb-1">毛利率</p>
                    <p
                      className={cn(
                        "font-bold",
                        margin >= 60
                          ? "text-matcha-600"
                          : margin >= 40
                          ? "text-wheat-600"
                          : "text-tomato-600"
                      )}
                    >
                      {margin.toFixed(0)}%
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <ChefHat className="w-4 h-4 text-caramel-500" />
                    <p className="text-xs font-medium text-caramel-600">配方原料</p>
                  </div>
                  <div className="space-y-1.5">
                    {recipe.length === 0 ? (
                      <p className="text-xs text-caramel-400 italic">暂未配置配方</p>
                    ) : (
                      recipe.slice(0, 4).map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center justify-between text-sm py-1 px-2.5 rounded-lg bg-caramel-50/60"
                        >
                          <span className="text-caramel-700">{r.ingredient?.name}</span>
                          <span className="font-medium text-caramel-800">
                            {r.quantity}
                            {r.ingredient?.unit}
                          </span>
                        </div>
                      ))
                    )}
                    {recipe.length > 4 && (
                      <p className="text-xs text-caramel-400 text-center pt-1">
                        +{recipe.length - 4} 种原料
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-caramel-900/40 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-thin bg-white rounded-3xl shadow-2xl animate-slide-up">
            <div className="sticky top-0 z-10 flex items-center justify-between px-7 py-5 bg-white/95 backdrop-blur-sm border-b border-caramel-100">
              <h3 className="text-xl font-bold text-caramel-900">
                {form.id ? "编辑产品" : "新增产品"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl hover:bg-caramel-50 text-caramel-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-7 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="block text-sm font-medium text-caramel-700 mb-1.5">
                    产品图标
                  </label>
                  <div className="grid grid-cols-6 gap-1.5 p-2.5 rounded-xl bg-caramel-50 border border-caramel-100">
                    {EMOJI_OPTIONS.map((e) => (
                      <button
                        key={e}
                        onClick={() => setForm((f) => ({ ...f, emoji: e }))}
                        className={cn(
                          "aspect-square rounded-lg flex items-center justify-center text-xl transition-all",
                          form.emoji === e
                            ? "bg-white shadow-sm scale-110 ring-2 ring-caramel-400"
                            : "hover:bg-white/70"
                        )}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-caramel-700 mb-1.5">
                      产品名称
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="如：牛角面包"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-caramel-700 mb-1.5">
                      销售单价 (元)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={form.salePrice}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, salePrice: e.target.value }))
                      }
                      placeholder="8.00"
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-caramel-700">
                    配方原料配置
                  </label>
                  <button
                    onClick={addEmptyIngredient}
                    className="text-xs text-caramel-600 hover:text-caramel-800 font-medium"
                  >
                    + 添加一行
                  </button>
                </div>
                <div className="rounded-2xl border border-caramel-100 overflow-hidden">
                  <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-caramel-50 text-xs font-medium text-caramel-600">
                    <div className="col-span-5">原料名称</div>
                    <div className="col-span-5">用量</div>
                    <div className="col-span-2"></div>
                  </div>
                  <div className="divide-y divide-caramel-50">
                    {form.recipeItems.map((item, idx) => {
                      const ing = ingredients.find((i) => i.id === item.ingredientId);
                      return (
                        <div
                          key={idx}
                          className="grid grid-cols-12 gap-2 items-center px-4 py-2.5 hover:bg-cream-50/60"
                        >
                          <div className="col-span-5">
                            <select
                              value={item.ingredientId}
                              onChange={(e) => {
                                const newItems = [...form.recipeItems];
                                newItems[idx].ingredientId = e.target.value;
                                setForm((f) => ({ ...f, recipeItems: newItems }));
                              }}
                              className="input-field !py-1.5 text-sm"
                            >
                              {ingredients.map((i) => (
                                <option key={i.id} value={i.id}>
                                  {i.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="col-span-5 flex items-center gap-1.5">
                            <input
                              type="number"
                              step="0.001"
                              value={item.quantity}
                              onChange={(e) => {
                                const newItems = [...form.recipeItems];
                                newItems[idx].quantity = e.target.value;
                                setForm((f) => ({ ...f, recipeItems: newItems }));
                              }}
                              placeholder="0"
                              className="input-field !py-1.5 text-sm"
                            />
                            <span className="text-sm text-caramel-500 w-8 shrink-0">
                              {ing?.unit}
                            </span>
                          </div>
                          <div className="col-span-2 flex justify-end">
                            <button
                              onClick={() => removeIngredientRow(idx)}
                              className="p-1.5 rounded-lg text-caramel-400 hover:text-tomato-500 hover:bg-tomato-50 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-cream-50 via-wheat-400/20 to-cream-50 border border-wheat-300/50">
                <div className="space-y-1">
                  <p className="text-xs text-caramel-500">预计单位成本</p>
                  <p className="text-2xl font-bold text-caramel-800">
                    ¥{estimatedCost.toFixed(2)}
                  </p>
                </div>
                {form.salePrice && parseFloat(form.salePrice) > 0 && (
                  <div className="text-right space-y-1">
                    <p className="text-xs text-caramel-500">预估毛利率</p>
                    <p
                      className={cn(
                        "text-2xl font-bold",
                        ((parseFloat(form.salePrice) - estimatedCost) /
                          parseFloat(form.salePrice)) *
                          100 >=
                        50
                          ? "text-matcha-600"
                          : "text-wheat-600"
                      )}
                    >
                      {(
                        ((parseFloat(form.salePrice) - estimatedCost) /
                          parseFloat(form.salePrice)) *
                        100
                      ).toFixed(0)}
                      %
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="sticky bottom-0 flex items-center justify-end gap-3 px-7 py-5 bg-white border-t border-caramel-100">
              <button onClick={() => setModalOpen(false)} className="btn-secondary">
                取消
              </button>
              <button onClick={handleSave} className="btn-primary">
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
