import { useState } from "react";
import {
  ShoppingCart,
  Package,
  CheckCircle2,
  Calendar,
  TrendingDown,
  Plus,
} from "lucide-react";
import { useBakeryStore, todayStr } from "@/store";
import { cn } from "@/lib/utils";

export default function Purchase() {
  const {
    ingredients,
    getDailyIngredientDemand,
    updateStock,
    dailyPlans,
    getProductCost,
    products,
  } = useBakeryStore();

  const [date, setDate] = useState(todayStr());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const demand = getDailyIngredientDemand(date);
  const needList = demand.filter((d) => d.needPurchase > 0);
  const hasPlan = dailyPlans.some((d) => d.date === date && d.planQuantity > 0);

  const todayPlanQty = dailyPlans
    .filter((d) => d.date === date)
    .reduce((s, d) => s + d.planQuantity, 0);
  const todayPlanCost = dailyPlans
    .filter((d) => d.date === date)
    .reduce((s, d) => s + getProductCost(d.productId) * d.planQuantity, 0);

  const totalPurchaseAmount = needList.reduce(
    (s, d) => s + d.needPurchase * d.ingredient.price,
    0
  );
  const selectedAmount = [...selectedIds].reduce((s, id) => {
    const found = needList.find((d) => d.ingredient.id === id);
    return s + (found ? found.needPurchase * found.ingredient.price : 0);
  }, 0);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === needList.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(needList.map((d) => d.ingredient.id)));
    }
  };

  const confirmPurchase = () => {
    if (selectedIds.size === 0) return;
    if (confirm(`确认采购 ${selectedIds.size} 项原料，入库并更新库存？`)) {
      selectedIds.forEach((id) => {
        const found = needList.find((d) => d.ingredient.id === id);
        if (found) updateStock(id, found.needPurchase);
      });
      setSelectedIds(new Set());
    }
  };

  const manualAddStock = (id: string) => {
    const amount = prompt("请输入入库数量：");
    if (amount && !isNaN(parseFloat(amount)) && parseFloat(amount) > 0) {
      updateStock(id, parseFloat(amount));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-caramel-900">采购清单</h3>
          <p className="text-sm text-caramel-500 mt-1">
            根据计划自动计算采购量，一键入库更新库存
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
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card !p-4 bg-gradient-to-br from-caramel-500/10 to-white border-caramel-200">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-caramel-100 flex items-center justify-center">
              <Package className="w-4 h-4 text-caramel-700" />
            </div>
            <span className="text-xs font-medium text-caramel-600">计划生产</span>
          </div>
          <p className="text-2xl font-bold text-caramel-800">
            {todayPlanQty}
            <span className="text-sm font-normal text-caramel-500 ml-1">个产品</span>
          </p>
          <p className="text-xs text-caramel-500 mt-1">原料成本 ¥{todayPlanCost.toFixed(0)}</p>
        </div>

        <div className="card !p-4 bg-gradient-to-br from-tomato-400/10 to-white">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-tomato-100 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-tomato-600" />
            </div>
            <span className="text-xs font-medium text-tomato-600">需采购</span>
          </div>
          <p className="text-2xl font-bold text-tomato-600">
            {needList.length}
            <span className="text-sm font-normal text-tomato-400 ml-1">项原料</span>
          </p>
          <p className="text-xs text-tomato-500 mt-1">低于安全库存</p>
        </div>

        <div className="card !p-4 bg-gradient-to-br from-wheat-400/15 to-white">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-wheat-100 flex items-center justify-center">
              <ShoppingCart className="w-4 h-4 text-wheat-600" />
            </div>
            <span className="text-xs font-medium text-wheat-600">采购金额</span>
          </div>
          <p className="text-2xl font-bold text-caramel-800">
            ¥{totalPurchaseAmount.toFixed(2)}
          </p>
          <p className="text-xs text-caramel-500 mt-1">按建议采购量计算</p>
        </div>

        <div className="card !p-4 bg-gradient-to-br from-matcha-400/10 to-white">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-matcha-100 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-matcha-600" />
            </div>
            <span className="text-xs font-medium text-matcha-600">已选采购</span>
          </div>
          <p className="text-2xl font-bold text-matcha-600">
            {selectedIds.size}
            <span className="text-sm font-normal text-matcha-400 ml-1">项</span>
          </p>
          <p className="text-xs text-matcha-500 mt-1">¥{selectedAmount.toFixed(2)}</p>
        </div>
      </div>

      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h4 className="font-bold text-caramel-900">原料清单</h4>
            <p className="text-xs text-caramel-500 mt-0.5">
              采购建议量 = 需求量 - 当前库存 + 安全库存
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={selectAll} className="btn-secondary text-sm py-2">
              {selectedIds.size === needList.length && needList.length > 0
                ? "取消全选"
                : "全选采购"}
            </button>
            <button
              onClick={confirmPurchase}
              disabled={selectedIds.size === 0}
              className={cn(
                "btn-primary",
                selectedIds.size === 0 && "opacity-50 cursor-not-allowed hover:translate-y-0 hover:bg-caramel-700"
              )}
            >
              <CheckCircle2 className="w-4 h-4" />
              确认入库 ({selectedIds.size})
            </button>
          </div>
        </div>

        {!hasPlan ? (
          <div className="py-16 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-caramel-50 flex items-center justify-center text-5xl">
              📋
            </div>
            <p className="text-lg font-semibold text-caramel-800 mb-1">
              还没有当天的烘焙计划
            </p>
            <p className="text-sm text-caramel-500 mb-4">
              请先到「每日计划」设置今日要做多少个产品～
            </p>
          </div>
        ) : needList.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-matcha-50 flex items-center justify-center text-5xl">
              ✨
            </div>
            <p className="text-lg font-semibold text-matcha-700 mb-1">
              太棒了！库存充足无需采购
            </p>
            <p className="text-sm text-caramel-500">
              所有原料都够今天的生产使用
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin rounded-2xl border border-caramel-100">
            <table className="w-full">
              <thead>
                <tr className="bg-caramel-50 text-left text-xs font-medium text-caramel-600 uppercase tracking-wider">
                  <th className="px-5 py-3.5 w-10"></th>
                  <th className="px-5 py-3.5">原料名称</th>
                  <th className="px-5 py-3.5">单价</th>
                  <th className="px-5 py-3.5">当前库存</th>
                  <th className="px-5 py-3.5">计划需求</th>
                  <th className="px-5 py-3.5">安全库存</th>
                  <th className="px-5 py-3.5">建议采购</th>
                  <th className="px-5 py-3.5">小计金额</th>
                  <th className="px-5 py-3.5 w-20"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-caramel-50">
                {demand.map((d) => {
                  const shortage = d.ingredient.stock <= d.ingredient.safetyStock;
                  const isSelected = selectedIds.has(d.ingredient.id);
                  return (
                    <tr
                      key={d.ingredient.id}
                      className={cn(
                        "transition-colors group",
                        isSelected && "bg-wheat-50/60",
                        d.needPurchase === 0 && "opacity-60"
                      )}
                    >
                      <td className="px-5 py-4">
                        <button
                          onClick={() => toggleSelect(d.ingredient.id)}
                          disabled={d.needPurchase === 0}
                          className={cn(
                            "w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all",
                            d.needPurchase === 0 && "opacity-30 cursor-not-allowed",
                            isSelected
                              ? "bg-caramel-600 border-caramel-600"
                              : "border-caramel-300 hover:border-caramel-500"
                          )}
                        >
                          {isSelected && (
                            <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 20 20" fill="currentColor">
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </button>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span className="font-medium text-caramel-800">
                            {d.ingredient.name}
                          </span>
                          {shortage && d.needPurchase > 0 && (
                            <span className="badge bg-tomato-50 text-tomato-600 border border-tomato-200">
                              库存不足
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-caramel-700">
                        ¥{d.ingredient.price.toFixed(2)}/{d.ingredient.unit}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "font-semibold",
                            shortage ? "text-tomato-600" : "text-caramel-700"
                          )}
                        >
                          {d.ingredient.stock.toFixed(2)} {d.ingredient.unit}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-caramel-700">
                        {d.demand > 0 ? (
                          <>
                            <b>{d.demand.toFixed(2)}</b> {d.ingredient.unit}
                          </>
                        ) : (
                          <span className="text-caramel-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-caramel-500">
                        {d.ingredient.safetyStock} {d.ingredient.unit}
                      </td>
                      <td className="px-5 py-4">
                        {d.needPurchase > 0 ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-lg bg-wheat-100 text-wheat-700 font-bold">
                            +{d.needPurchase.toFixed(2)} {d.ingredient.unit}
                          </span>
                        ) : (
                          <span className="text-matcha-600 font-medium">✓ 充足</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {d.needPurchase > 0 ? (
                          <span className="font-bold text-caramel-800">
                            ¥{(d.needPurchase * d.ingredient.price).toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-caramel-400">¥0.00</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => manualAddStock(d.ingredient.id)}
                          className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-caramel-500 hover:bg-caramel-50 hover:text-caramel-700 transition-all"
                          title="手动入库"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h4 className="font-bold text-caramel-900 mb-4">全部原料库存总览</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {ingredients.map((ing) => {
            const low = ing.stock <= ing.safetyStock;
            return (
              <div
                key={ing.id}
                className={cn(
                  "p-3 rounded-xl border transition-all",
                  low
                    ? "bg-tomato-50 border-tomato-200"
                    : "bg-white border-caramel-100 hover:border-caramel-200"
                )}
              >
                <p className="text-xs font-medium text-caramel-600 truncate mb-1">
                  {ing.name}
                </p>
                <p
                  className={cn(
                    "text-lg font-bold",
                    low ? "text-tomato-600" : "text-caramel-800"
                  )}
                >
                  {ing.stock.toFixed(1)}
                  <span className="text-xs font-normal text-caramel-500 ml-0.5">
                    {ing.unit}
                  </span>
                </p>
                <div className="h-1 mt-2 bg-caramel-100 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      low ? "bg-tomato-500" : "bg-matcha-500"
                    )}
                    style={{
                      width: `${Math.min(
                        100,
                        (ing.stock / (ing.safetyStock * 4)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
