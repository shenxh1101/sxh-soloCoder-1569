import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { TrendingUp, TrendingDown, Award, AlertTriangle } from "lucide-react";
import { useBakeryStore } from "@/store";
import { cn } from "@/lib/utils";

const COLORS = ["#8B5E3C", "#E8B86D", "#7CB342", "#E57373", "#D3A458", "#A16E2F"];

export default function Statistics() {
  const { products, getMonthlyStats, getWeeklyStats, getDailyTrend, getProductCost } =
    useBakeryStore();
  const now = new Date();
  const [range, setRange] = useState<"week" | "month">("week");

  const monthStats = getMonthlyStats(now.getFullYear(), now.getMonth() + 1);
  const weeklyStats = getWeeklyStats();
  const trendData = getDailyTrend(range === "week" ? 7 : 30);

  const salesRanking = [...weeklyStats.productStats]
    .map((s) => ({
      ...s,
      revenue: s.planTotal * (products.find((p) => p.id === s.productId)?.salePrice || 0),
      cost: s.planTotal * getProductCost(s.productId),
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const wasteRanking = [...weeklyStats.productStats]
    .filter((s) => s.wasteTotal > 0)
    .map((s) => ({
      ...s,
      wasteCost: s.wasteTotal * getProductCost(s.productId),
    }))
    .sort((a, b) => b.wasteRate - a.wasteRate);

  const pieData = products.map((p, idx) => {
    const stat = weeklyStats.productStats.find((s) => s.productId === p.id);
    return {
      name: `${p.emoji} ${p.name}`,
      value: stat?.planTotal || 0,
      color: COLORS[idx % COLORS.length],
    };
  }).filter(d => d.value > 0);

  const bestSeller = salesRanking[0];
  const worstWaste = wasteRanking[0];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-caramel-900">统计分析</h3>
          <p className="text-sm text-caramel-500 mt-1">数据驱动经营，越做越好！</p>
        </div>
        <div className="flex items-center gap-2 p-1 rounded-xl bg-white border border-caramel-200 shadow-card">
          {(["week", "month"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                range === r
                  ? "bg-caramel-600 text-white shadow-sm"
                  : "text-caramel-600 hover:bg-caramel-50"
              )}
            >
              {r === "week" ? "近7天" : "近30天"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="stat-card bg-gradient-to-br from-caramel-500 via-caramel-600 to-caramel-700 text-white">
          <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-white/70">本月销售额</span>
              <TrendingUp className="w-5 h-5 text-white/80" />
            </div>
            <p className="text-3xl font-bold">¥{monthStats.totalRevenue.toFixed(0)}</p>
            <p className="text-sm text-white/70 mt-1.5">
              预计利润 ¥{monthStats.profit.toFixed(0)}
            </p>
          </div>
        </div>

        <div className="stat-card bg-gradient-to-br from-matcha-400 via-matcha-500 to-matcha-600 text-white">
          <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-white/80">本月总成本</span>
              <Award className="w-5 h-5 text-white/80" />
            </div>
            <p className="text-3xl font-bold">¥{monthStats.totalCost.toFixed(0)}</p>
            <p className="text-sm text-white/80 mt-1.5">
              利润率 {monthStats.totalRevenue > 0
                ? ((monthStats.profit / monthStats.totalRevenue) * 100).toFixed(1)
                : 0}%
            </p>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-wheat-100 flex items-center justify-center">
              <Award className="w-5 h-5 text-wheat-600" />
            </div>
            <div>
              <p className="text-xs text-caramel-500">本周畅销王</p>
              <p className="text-lg font-bold text-caramel-800">
                {bestSeller ? `${bestSeller.emoji} ${bestSeller.productName}` : "—"}
              </p>
            </div>
          </div>
          <div className="text-2xl font-bold text-matcha-600">
            ¥{bestSeller?.revenue.toFixed(0) || 0}
          </div>
          <p className="text-xs text-caramel-500 mt-0.5">
            销售 {bestSeller?.planTotal || 0} 个
          </p>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-tomato-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-tomato-600" />
            </div>
            <div>
              <p className="text-xs text-caramel-500">损耗最严重</p>
              <p className="text-lg font-bold text-caramel-800">
                {worstWaste ? `${worstWaste.emoji} ${worstWaste.productName}` : "无"}
              </p>
            </div>
          </div>
          <div className="text-2xl font-bold text-tomato-600">
            {worstWaste?.wasteRate || 0}%
          </div>
          <p className="text-xs text-caramel-500 mt-0.5">
            浪费 ¥{worstWaste?.wasteCost.toFixed(2) || 0}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="card xl:col-span-2">
          <h4 className="font-bold text-caramel-900 mb-1">营收与成本趋势</h4>
          <p className="text-xs text-caramel-500 mb-4">{range === "week" ? "最近7天" : "最近30天"}每日数据</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5E3C" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#8B5E3C" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E8B86D" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#E8B86D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAD4AE" vertical={false} />
                <XAxis dataKey="date" stroke="#A16E2F" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#A16E2F" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `¥${v}`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFF8F0",
                    border: "1px solid #EAD4AE",
                    borderRadius: 12,
                    fontSize: 13,
                  }}
                  formatter={(value: number) => `¥${value.toFixed(2)}`}
                />
                <Legend wrapperStyle={{ paddingTop: 10 }} iconType="circle" />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="营收"
                  stroke="#8B5E3C"
                  strokeWidth={3}
                  dot={{ fill: "#8B5E3C", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="cost"
                  name="成本"
                  stroke="#E8B86D"
                  strokeWidth={3}
                  dot={{ fill: "#E8B86D", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="waste"
                  name="损耗"
                  stroke="#E57373"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ fill: "#E57373", strokeWidth: 2, r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h4 className="font-bold text-caramel-900 mb-1">本周产量占比</h4>
          <p className="text-xs text-caramel-500 mb-4">各产品生产数量分布</p>
          {pieData.length > 0 ? (
            <>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFF8F0",
                        border: "1px solid #EAD4AE",
                        borderRadius: 12,
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-2">
                {pieData.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                      <span className="text-caramel-700">{d.name}</span>
                    </div>
                    <span className="font-medium text-caramel-800">{d.value}个</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-64 flex items-center justify-center text-caramel-400 text-sm">
              暂无生产数据
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card">
          <h4 className="font-bold text-caramel-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-matcha-500" />
            本周销售排行
          </h4>
          <div className="space-y-3">
            {salesRanking.map((s, idx) => {
              const max = salesRanking[0]?.revenue || 1;
              return (
                <div key={s.productId} className="p-3 rounded-xl bg-gradient-to-r from-cream-50 to-white border border-caramel-100">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold",
                          idx === 0
                            ? "bg-gradient-to-br from-wheat-400 to-wheat-500 text-white"
                            : idx === 1
                            ? "bg-gradient-to-br from-caramel-300 to-caramel-400 text-white"
                            : idx === 2
                            ? "bg-gradient-to-br from-caramel-200 to-caramel-300 text-caramel-800"
                            : "bg-caramel-100 text-caramel-600"
                        )}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-2xl">{s.emoji}</span>
                      <span className="font-semibold text-caramel-800">{s.productName}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-caramel-800">¥{s.revenue.toFixed(0)}</p>
                      <p className="text-xs text-caramel-500">{s.planTotal}个</p>
                    </div>
                  </div>
                  <div className="h-2 bg-caramel-100/60 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-caramel-500 to-caramel-600 rounded-full"
                      style={{ width: `${(s.revenue / max) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h4 className="font-bold text-caramel-900 mb-4 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-tomato-500" />
            损耗率分析（高→低）
          </h4>
          {wasteRanking.length === 0 ? (
            <div className="h-56 flex items-center justify-center">
              <div className="text-center">
                <div className="text-5xl mb-2">🎊</div>
                <p className="text-matcha-600 font-semibold">零损耗！经营出色</p>
                <p className="text-sm text-caramel-500 mt-1">本周所有产品都卖光光啦</p>
              </div>
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={wasteRanking.map((w) => ({
                    name: `${w.emoji}${w.productName}`,
                    损耗率: w.wasteRate,
                    损耗成本: w.wasteCost,
                  }))}
                  layout="vertical"
                  margin={{ left: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAD4AE" horizontal={false} />
                  <XAxis type="number" stroke="#A16E2F" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="#5E4028"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    width={85}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFF8F0",
                      border: "1px solid #EAD4AE",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    formatter={(value: number, name: string) =>
                      name === "损耗率" ? `${value}%` : `¥${value.toFixed(2)}`
                    }
                  />
                  <Bar dataKey="损耗率" radius={[0, 8, 8, 0]} barSize={22}>
                    {wasteRanking.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          wasteRanking[index].wasteRate > 20
                            ? "#E57373"
                            : wasteRanking[index].wasteRate > 10
                            ? "#E8B86D"
                            : "#9CCC65"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h4 className="font-bold text-caramel-900 mb-4">💡 经营建议</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-matcha-50 to-white border border-matcha-200">
            <p className="font-semibold text-matcha-700 mb-1">👍 做得好的</p>
            <p className="text-sm text-caramel-700 leading-relaxed">
              {bestSeller
                ? `「${bestSeller.productName}」贡献了最高营收 ¥${bestSeller.revenue.toFixed(
                    0
                  )}，建议增加备货量或搭配套餐推广。`
                : "暂无销售数据，开始记录每日计划吧！"}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-gradient-to-br from-tomato-50 to-white border border-tomato-200">
            <p className="font-semibold text-tomato-700 mb-1">⚠️ 需要改进</p>
            <p className="text-sm text-caramel-700 leading-relaxed">
              {worstWaste
                ? `「${worstWaste.productName}」损耗率高达 ${worstWaste.wasteRate}%，建议减少 ${Math.round(
                    worstWaste.wasteTotal * 0.7
                  )} 个生产量或调整销售策略。`
                : "当前零损耗，继续保持！"}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-gradient-to-br from-wheat-50 to-white border border-wheat-300">
            <p className="font-semibold text-wheat-700 mb-1">📈 本月毛利率</p>
            <p className="text-sm text-caramel-700 leading-relaxed">
              本月毛利率约{" "}
              <b className={cn(
                monthStats.totalRevenue > 0 && (monthStats.profit / monthStats.totalRevenue) * 100 > 50
                  ? "text-matcha-600"
                  : "text-wheat-700"
              )}>
                {monthStats.totalRevenue > 0
                  ? ((monthStats.profit / monthStats.totalRevenue) * 100).toFixed(1)
                  : 0}
                %
              </b>
              {monthStats.totalRevenue > 0 && (monthStats.profit / monthStats.totalRevenue) * 100 < 50
                ? "，建议适当提高售价或寻找更优质的原料供应商。"
                : "，保持在健康水平。"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
