import { useState, useMemo } from "react";
import { Minus, Plus, Calendar, ChefHat, CheckCircle, Sparkles } from "lucide-react";
import { useBakeryStore, todayStr } from "@/store";
import { useNavigate } from "react-router-dom";

export default function DailyPlan() {
  const navigate = useNavigate();
  const {
    products,
    getProductCost,
    getProductRecipe,
    getDailyPlan,
    setDailyPlan,
    getDailyIngredientDemand,
    confirmProduction,
    dailyPlans,
  } = useBakeryStore();

  const [date, setDate] = useState(todayStr());
  const plan = getDailyPlan(date);
  const demand = getDailyIngredientDemand(date);

  const planMap = useMemo(() => {
    const m = new Map<string, number>();
    plan.forEach((p) => m.set(p.productId, p.planQuantity));
    return m;
  }, [plan]);

  const totals = useMemo(() => {
    let totalQty = 0;
    let totalCost = 0;
    let totalRevenue = 0;
    products.forEach((p) => {
      const qty = planMap.get(p.id) || 0;
      totalQty += qty;
      totalCost += qty * getProductCost(p.id);
      totalRevenue += qty * p.salePrice;
    });
    return { totalQty, totalCost, totalRevenue };
  }, [products, planMap, getProductCost]);

  const todayPlanObj = dailyPlans.find(
    (d) => d.date === date && d.actualQuantity > 0
  );
  const isConfirmed = !!todayPlanObj;

  const handleQtyChange = (productId: string, qty: number) => {
    setDailyPlan(date, productId, Math.max(0, qty));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-caramel-900">每日烘焙计划</h3>
          <p className="text-sm text-caramel-500 mt-1">
            输入计划数量，系统自动计算原料需求
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-caramel-200 shadow-card">
            <Calendar className="w-4 h-4 text-caramel-500" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent outline-none text-caramel-800 font-medium"
            />
          </div>
          {totals.totalQty > 0 && !isConfirmed && (
            <button
              onClick={() => {
                if (confirm("确认开始生产？将自动扣减原料库存")) {
                  confirmProduction(date);
                }
              }}
              className="btn-primary"
            >
              <CheckCircle className="w-4 h-4" />
              确认生产
            </button>
          )}
          {totals.totalQty > 0 && !isConfirmed && (
            <button onClick={() => navigate("/purchase")} className="btn-secondary">
              <Sparkles className="w-4 h-4" />
              生成采购清单
            </button>
          )}
        </div>
      </div>

      {isConfirmed && (
        <div className="p-4 rounded-2xl bg-matcha-50 border border-matcha-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-matcha-100 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-matcha-600" />
          </div>
          <div>
            <p className="font-semibold text-matcha-700">今日生产已确认</p>
            <p className="text-sm text-matcha-600">原料库存已自动扣减，祝您大卖！</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card !p-4 bg-gradient-to-br from-caramel-50 to-white">
          <p className="text-xs text-caramel-500 mb-1">计划总数</p>
          <p className="text-2xl font-bold text-caramel-800">
            {totals.totalQty}
            <span className="text-sm font-normal ml-1 text-caramel-500">个</span>
          </p>
        </div>
        <div className="card !p-4 bg-gradient-to-br from-wheat-50 to-white">
          <p className="text-xs text-caramel-500 mb-1">原料成本</p>
          <p className="text-2xl font-bold text-caramel-800">
            ¥{totals.totalCost.toFixed(2)}
          </p>
        </div>
        <div className="card !p-4 bg-gradient-to-br from-matcha-50 to-white">
          <p className="text-xs text-caramel-500 mb-1">预估收入</p>
          <p className="text-2xl font-bold text-matcha-600">
            ¥{totals.totalRevenue.toFixed(2)}
          </p>
        </div>
        <div className="card !p-4 bg-gradient-to-br from-cream-50 to-white">
          <p className="text-xs text-caramel-500 mb-1">预估毛利</p>
          <p className="text-2xl font-bold text-caramel-700">
            ¥{(totals.totalRevenue - totals.totalCost).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 card">
          <h4 className="font-bold text-caramel-900 mb-4 flex items-center gap-2">
            <ChefHat className="w-5 h-5 text-caramel-500" />
            产品计划
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((p) => {
              const qty = planMap.get(p.id) || 0;
              const cost = getProductCost(p.id);
              const recipe = getProductRecipe(p.id);
              return (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl border border-caramel-100 bg-gradient-to-br from-white to-cream-50/50 hover:border-caramel-200 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-3xl shadow-sm border border-caramel-100">
                        {p.emoji}
                      </div>
                      <div>
                        <h5 className="font-semibold text-caramel-800">{p.name}</h5>
                        <p className="text-xs text-caramel-500">
                          成本 ¥{cost.toFixed(2)} · 售价 ¥{p.salePrice.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleQtyChange(p.id, qty - 10)}
                        className="w-7 h-7 rounded-lg bg-caramel-50 text-caramel-600 text-xs font-medium hover:bg-caramel-100 transition-colors"
                      >
                        -10
                      </button>
                      <button
                        onClick={() => handleQtyChange(p.id, qty - 1)}
                        className="w-9 h-9 rounded-xl bg-caramel-100 text-caramel-700 flex items-center justify-center hover:bg-caramel-200 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={qty || ""}
                        placeholder="0"
                        onChange={(e) =>
                          handleQtyChange(p.id, parseInt(e.target.value) || 0)
                        }
                        className="w-16 text-center font-bold text-xl text-caramel-800 bg-transparent outline-none"
                      />
                      <button
                        onClick={() => handleQtyChange(p.id, qty + 1)}
                        className="w-9 h-9 rounded-xl bg-caramel-600 text-white flex items-center justify-center hover:bg-caramel-700 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleQtyChange(p.id, qty + 10)}
                        className="w-7 h-7 rounded-lg bg-caramel-50 text-caramel-600 text-xs font-medium hover:bg-caramel-100 transition-colors"
                      >
                        +10
                      </button>
                    </div>
                  </div>
                  {recipe.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {recipe.slice(0, 5).map((r) => (
                        <span
                          key={r.id}
                          className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/80 text-xs text-caramel-600 border border-caramel-100"
                        >
                          {r.ingredient?.name} {r.quantity}
                          {r.ingredient?.unit}
                        </span>
                      ))}
                    </div>
                  )}
                  {qty > 0 && (
                    <div className="mt-3 pt-3 border-t border-caramel-100 flex items-center justify-between text-xs">
                      <span className="text-caramel-500">小计成本</span>
                      <span className="font-semibold text-caramel-700">
                        ¥{(qty * cost).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h4 className="font-bold text-caramel-900 mb-4">原料需求概览</h4>
          <div className="space-y-2">
            {demand
              .filter((d) => d.demand > 0)
              .map((d) => (
                <div key={d.ingredient.id} className="p-3 rounded-xl bg-caramel-50/70">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-caramel-800 text-sm">
                      {d.ingredient.name}
                    </span>
                    <span className="text-xs text-caramel-500">
                      库存 {d.ingredient.stock.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-caramel-600">
                      需求 <b className="text-caramel-800">{d.demand.toFixed(2)}</b>
                      {d.ingredient.unit}
                    </span>
                    {d.needPurchase > 0 && (
                      <span className="text-xs font-medium text-tomato-600 bg-tomato-50 px-2 py-0.5 rounded-md">
                        需采购 +{d.needPurchase.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            {demand.filter((d) => d.demand > 0).length === 0 && (
              <div className="py-10 text-center text-caramel-400">
                <p className="text-4xl mb-2">🥖</p>
                <p className="text-sm">先在左侧设置计划数量吧～</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
