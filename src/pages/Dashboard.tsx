import {
  TrendingUp,
  AlertTriangle,
  DollarSign,
  PackageMinus,
  ChevronRight,
  TrendingDown,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useBakeryStore, todayStr } from "@/store";

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    ingredients,
    products,
    getDailyPlan,
    getProductCost,
    getMonthlyStats,
    getWeeklyStats,
    getProductStock,
  } = useBakeryStore();

  const today = todayStr();
  const now = new Date();
  const monthlyStats = getMonthlyStats(now.getFullYear(), now.getMonth() + 1);
  const todayPlan = getDailyPlan(today);
  const weeklyStats = getWeeklyStats();
  const todayStock = getProductStock(today);

  const totalPlanToday = todayPlan.reduce((s, p) => s + p.planQuantity, 0);
  const todayCost = todayPlan.reduce(
    (s, p) => s + getProductCost(p.productId) * p.planQuantity,
    0
  );
  const totalProducedToday = todayStock.reduce((s, p) => s + p.produced, 0);
  const totalSoldToday = todayStock.reduce((s, p) => s + p.sold, 0);
  const totalWastedToday = todayStock.reduce((s, p) => s + p.wasted, 0);

  const lowStockItems = ingredients.filter(
    (i) => i.stock <= i.safetyStock * 1.5
  );

  const topSellers = [...weeklyStats.productStats]
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 4);

  const highWasteProducts = [...weeklyStats.productStats]
    .filter((p) => p.wasteRate > 0)
    .sort((a, b) => b.wasteRate - a.wasteRate)
    .slice(0, 3);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="stat-card bg-gradient-to-br from-caramel-500 via-caramel-600 to-caramel-700 text-white">
          <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
          <div className="absolute -right-10 top-8 w-24 h-24 rounded-full bg-white/5" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="text-xs text-white/70">本月实际</span>
            </div>
            <p className="text-3xl font-bold">¥{monthlyStats.totalRevenue.toFixed(0)}</p>
            <p className="text-sm text-white/70 mt-1">已售销售额</p>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-matcha-400 via-matcha-500 to-matcha-600 text-white">
          <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
              <span className="text-xs text-white/70">本月</span>
            </div>
            <p className="text-3xl font-bold">¥{monthlyStats.netProfit.toFixed(0)}</p>
            <p className="text-sm text-white/70 mt-1">净利润 (扣损耗)</p>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-wheat-400 via-wheat-500 to-wheat-600 text-white">
          <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <PackageMinus className="w-5 h-5" />
              </div>
              <span className="text-xs text-white/80">今日计划</span>
            </div>
            <p className="text-3xl font-bold">{totalPlanToday}<span className="text-lg font-normal ml-1">个</span></p>
            <p className="text-sm text-white/80 mt-1">已生产 {totalProducedToday} 个</p>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-tomato-400 via-tomato-500 to-tomato-600 text-white">
          <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <TrendingDown className="w-5 h-5" />
              </div>
              <span className="text-xs text-white/80">本月损耗</span>
            </div>
            <p className="text-3xl font-bold">¥{monthlyStats.totalWasteCost.toFixed(0)}</p>
            <p className="text-sm text-white/80 mt-1">损耗 {monthlyStats.totalWasted} 个 / {monthlyStats.wasteRate}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-lg font-bold text-caramel-900">库存预警</h3>
              <p className="text-sm text-caramel-500 mt-1">
                低于安全库存的原料需要及时采购
              </p>
            </div>
            <button
              onClick={() => navigate("/purchase")}
              className="btn-secondary text-sm py-2"
            >
              查看采购清单
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs font-medium text-caramel-500 uppercase tracking-wider">
                  <th className="pb-3 pr-4">原料</th>
                  <th className="pb-3 pr-4">单位</th>
                  <th className="pb-3 pr-4">当前库存</th>
                  <th className="pb-3 pr-4">安全库存</th>
                  <th className="pb-3">状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-caramel-100">
                {lowStockItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-caramel-400">
                      🎉 所有原料库存充足，无需担心！
                    </td>
                  </tr>
                ) : (
                  lowStockItems.map((item) => {
                    const isCritical = item.stock <= item.safetyStock;
                    return (
                      <tr key={item.id} className="group">
                        <td className="py-3 pr-4">
                          <span className="font-medium text-caramel-800">
                            {item.name}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-caramel-600">{item.unit}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`font-semibold ${
                              isCritical ? "text-tomato-600" : "text-wheat-600"
                            }`}
                          >
                            {item.stock.toFixed(2)}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-caramel-500">
                          {item.safetyStock}
                        </td>
                        <td className="py-3">
                          <span
                            className={`badge ${
                              isCritical
                                ? "bg-tomato-50 text-tomato-600 border border-tomato-200"
                                : "bg-wheat-50 text-wheat-600 border border-wheat-200"
                            }`}
                          >
                            {isCritical ? "⚠️ 紧急采购" : "📦 即将不足"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-bold text-caramel-900 mb-1">本周畅销榜</h3>
          <p className="text-sm text-caramel-500 mb-5">按实际卖出数量排名</p>
          <div className="space-y-3">
            {topSellers.map((p, idx) => {
              const maxVal = topSellers[0]?.sold || 1;
              const percent = (p.sold / maxVal) * 100;
              const colors = [
                "from-caramel-500 to-caramel-600",
                "from-wheat-500 to-wheat-600",
                "from-matcha-400 to-matcha-500",
                "from-caramel-300 to-caramel-400",
              ];
              return (
                <div key={p.productId}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                          idx === 0
                            ? "bg-wheat-400 text-caramel-900"
                            : "bg-caramel-100 text-caramel-600"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-lg">{p.emoji}</span>
                      <span className="font-medium text-caramel-800 text-sm">
                        {p.productName}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-caramel-700">
                      卖出 {p.sold}个
                    </span>
                  </div>
                  <div className="h-2 bg-caramel-50 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${colors[idx]} rounded-full transition-all duration-700 ease-out`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card">
          <h3 className="text-lg font-bold text-caramel-900 mb-1">损耗率最高</h3>
          <p className="text-sm text-caramel-500 mb-5">
            这些产品建议下次少做一点～
          </p>
          {highWasteProducts.length === 0 ? (
            <div className="py-10 text-center text-caramel-400">
              🌟 太棒了！本周暂无损耗记录
            </div>
          ) : (
            <div className="space-y-4">
              {highWasteProducts.map((p) => (
                <div key={p.productId} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-tomato-50 flex items-center justify-center text-2xl">
                    {p.emoji}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-medium text-caramel-800">
                        {p.productName}
                      </span>
                      <span className="text-sm font-bold text-tomato-600">
                        {p.wasteRate}%
                      </span>
                    </div>
                    <div className="h-2.5 bg-caramel-50 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-tomato-400 to-tomato-500 rounded-full"
                        style={{ width: `${Math.min(p.wasteRate * 5, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-caramel-500 mt-1">
                      损耗 {p.wasted} 个 / 生产 {p.produced} 个
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-bold text-caramel-900 mb-1">产品成本速查</h3>
          <p className="text-sm text-caramel-500 mb-5">帮你定价心里有底</p>
          <div className="grid grid-cols-2 gap-3">
            {products.map((p) => {
              const cost = getProductCost(p.id);
              const profit = p.salePrice - cost;
              const rate = p.salePrice > 0 ? (profit / p.salePrice) * 100 : 0;
              return (
                <div
                  key={p.id}
                  className="p-4 rounded-xl bg-gradient-to-br from-cream-50 to-white border border-caramel-100 hover:border-caramel-300 transition-colors"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{p.emoji}</span>
                    <span className="font-medium text-caramel-800 text-sm">
                      {p.name}
                    </span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-caramel-500">成本价</span>
                      <span className="font-semibold text-caramel-700">
                        ¥{cost.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-caramel-500">售价</span>
                      <span className="font-semibold text-caramel-900">
                        ¥{p.salePrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-caramel-100 mt-1">
                      <span className="text-caramel-500">毛利率</span>
                      <span
                        className={`font-bold ${
                          rate >= 50 ? "text-matcha-600" : "text-wheat-600"
                        }`}
                      >
                        {rate.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-bold text-caramel-900 mb-1">今日成品库存</h3>
        <p className="text-sm text-caramel-500 mb-5">
          已生产 {totalProducedToday} 个 · 已卖出 {totalSoldToday} 个 · 损耗 {totalWastedToday} 个
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {todayStock.map((s) => (
            <div
              key={s.product.id}
              className="p-4 rounded-xl bg-gradient-to-br from-cream-50 to-white border border-caramel-100"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{s.product.emoji}</span>
                <span className="font-medium text-caramel-800 text-sm">
                  {s.product.name}
                </span>
              </div>
              <div className="text-2xl font-bold text-caramel-900 mb-2">
                {s.stock}
                <span className="text-sm font-normal text-caramel-500 ml-1">个剩余</span>
              </div>
              <div className="text-xs text-caramel-500 space-y-0.5">
                <div className="flex justify-between">
                  <span>生产</span>
                  <span className="font-medium text-caramel-700">{s.produced}</span>
                </div>
                <div className="flex justify-between">
                  <span>卖出</span>
                  <span className="font-medium text-matcha-600">{s.sold}</span>
                </div>
                <div className="flex justify-between">
                  <span>损耗</span>
                  <span className="font-medium text-tomato-600">{s.wasted}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
