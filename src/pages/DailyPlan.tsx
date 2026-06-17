import { useState, useMemo } from "react";
import {
  Minus,
  Plus,
  Calendar,
  ChefHat,
  CheckCircle,
  Sparkles,
  XCircle,
  AlertTriangle,
} from "lucide-react";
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
    cancelProduction,
    getProductStock,
  } = useBakeryStore();

  const [date, setDate] = useState(todayStr());
  const plan = getDailyPlan(date);
  const demand = getDailyIngredientDemand(date);
  const stock = getProductStock(date);

  const planMap = useMemo(() => {
    const m = new Map<string, number>();
    plan.forEach((p) => m.set(p.productId, p.planQuantity));
    return m;
  }, [plan]);

  const confirmedMap = useMemo(() => {
    const m = new Map<string, boolean>();
    plan.forEach((p) => m.set(p.productId, p.isConfirmed));
    return m;
  }, [plan]);

  const stockMap = useMemo(() => {
    const m = new Map<string, { produced: number; wasted: number; sold: number; stock: number }>();
    stock.forEach((s) => m.set(s.product.id, { produced: s.produced, wasted: s.wasted, sold: s.sold, stock: s.stock }));
    return m;
  }, [stock]);

  const anyConfirmed = plan.some((p) => p.isConfirmed);
  const allConfirmed = plan.length > 0 && plan.every((p) => p.isConfirmed || p.planQuantity === 0);

  const totals = useMemo(() => {
    let totalQty = 0;
    let totalCost = 0;
    let totalRevenue = 0;
    let totalProduced = 0;
    let totalWasted = 0;
    let totalSold = 0;
    products.forEach((p) => {
      const qty = planMap.get(p.id) || 0;
      const s = stockMap.get(p.id);
      totalQty += qty;
      totalCost += qty * getProductCost(p.id);
      totalRevenue += qty * p.salePrice;
      if (s) {
        totalProduced += s.produced;
        totalWasted += s.wasted;
        totalSold += s.sold;
      }
    });
    return { totalQty, totalCost, totalRevenue, totalProduced, totalWasted, totalSold };
  }, [products, planMap, stockMap, getProductCost]);

  const handleQtyChange = (productId: string, qty: number) => {
    setDailyPlan(date, productId, Math.max(0, qty));
  };

  const handleConfirm = () => {
    if (confirm("确认开始生产？将自动扣减原料库存并生成成品库存")) {
      confirmProduction(date);
    }
  };

  const handleCancel = () => {
    if (confirm("确定要取消今日生产吗？将退回原料库存，已记录的损耗不会受影响")) {
      cancelProduction(date);
    }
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
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-caramel-200 shadow-card">
            <Calendar className="w-4 h-4 text-caramel-500" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent outline-none text-caramel-800 font-medium"
            />
          </div>
          {totals.totalQty > 0 && !allConfirmed && (
            <button onClick={handleConfirm} className="btn-primary">
              <CheckCircle className="w-4 h-4" />
              确认生产
            </button>
          )}
          {anyConfirmed && (
            <button onClick={handleCancel} className="btn-secondary !bg-tomato-50 !text-tomato-600 !border-tomato-200 hover:!bg-tomato-100">
              <XCircle className="w-4 h-4" />
              取消生产
            </button>
          )}
          {totals.totalQty > 0 && (
            <button onClick={() => navigate("/purchase")} className="btn-secondary">
              <Sparkles className="w-4 h-4" />
              生成采购清单
            </button>
          )}
        </div>
      </div>

      {anyConfirmed && (
        <div className="p-4 rounded-2xl bg-matcha-50 border border-matcha-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-matcha-100 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-matcha-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-matcha-700">今日生产已确认</p>
            <p className="text-sm text-matcha-600">
              原料库存已扣减，成品库存已生成。已生产 {totals.totalProduced} 个，
              已卖出 {totals.totalSold} 个，损耗 {totals.totalWasted} 个
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="card !p-4 bg-gradient-to-br from-caramel-50 to-white">
          <p className="text-xs text-caramel-500 mb-1">计划总数</p>
          <p className="text-2xl font-bold text-caramel-800">
            {totals.totalQty}
            <span className="text-sm font-normal ml-1 text-caramel-500">个</span>
          </p>
        </div>
        <div className="card !p-4 bg-gradient-to-br from-wheat-50 to-white">
          <p className="text-xs text-caramel-500 mb-1">已生产</p>
          <p className="text-2xl font-bold text-wheat-600">
            {totals.totalProduced}
            <span className="text-sm font-normal ml-1 text-wheat-400">个</span>
          </p>
        </div>
        <div className="card !p-4 bg-gradient-to-br from-matcha-50 to-white">
          <p className="text-xs text-caramel-500 mb-1">已卖出</p>
          <p className="text-2xl font-bold text-matcha-600">
            {totals.totalSold}
            <span className="text-sm font-normal ml-1 text-matcha-400">个</span>
          </p>
        </div>
        <div className="card !p-4 bg-gradient-to-br from-tomato-50 to-white">
          <p className="text-xs text-caramel-500 mb-1">已损耗</p>
          <p className="text-2xl font-bold text-tomato-500">
            {totals.totalWasted}
            <span className="text-sm font-normal ml-1 text-tomato-300">个</span>
          </p>
        </div>
        <div className="card !p-4 bg-gradient-to-br from-cream-50 to-white">
          <p className="text-xs text-caramel-500 mb-1">原料成本</p>
          <p className="text-2xl font-bold text-caramel-700">
            ¥{totals.totalCost.toFixed(0)}
          </p>
        </div>
        <div className="card !p-4 bg-gradient-to-br from-cream-50 to-white">
          <p className="text-xs text-caramel-500 mb-1">预估收入</p>
          <p className="text-2xl font-bold text-caramel-800">
            ¥{totals.totalRevenue.toFixed(0)}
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
              const isConfirmed = confirmedMap.get(p.id) || false;
              const s = stockMap.get(p.id);

              return (
                <div
                  key={p.id}
                  className={`p-4 rounded-2xl border bg-gradient-to-br from-white to-cream-50/50 hover:border-caramel-200 transition-all ${
                    isConfirmed ? "border-matcha-200 ring-2 ring-matcha-100" : "border-caramel-100"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-3xl shadow-sm border border-caramel-100">
                        {p.emoji}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-semibold text-caramel-800">{p.name}</h5>
                          {isConfirmed && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-matcha-100 text-matcha-700 font-medium">
                              已生产
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-caramel-500">
                          成本 ¥{cost.toFixed(2)} · 售价 ¥{p.salePrice.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {s && isConfirmed && (
                    <div className="mb-3 p-2.5 rounded-xl bg-matcha-50/50 border border-matcha-100">
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="text-center">
                          <p className="text-caramel-500">已生产</p>
                          <p className="font-bold text-caramel-800 text-base">{s.produced}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-caramel-500">剩余</p>
                          <p className="font-bold text-matcha-600 text-base">{s.stock}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-caramel-500">损耗</p>
                          <p className="font-bold text-tomato-500 text-base">{s.wasted}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-1.5">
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

                  {isConfirmed && qty > s?.produced! && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-wheat-600 bg-wheat-50 p-2 rounded-lg">
                      <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>计划已增加，需再次点"确认生产"才能扣减原料</span>
                    </div>
                  )}

                  {recipe.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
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
