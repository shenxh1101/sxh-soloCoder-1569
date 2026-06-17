import { useState, useMemo } from "react";
import { Plus, Trash2, Calendar, AlertCircle, Filter, PackageCheck } from "lucide-react";
import { useBakeryStore, todayStr } from "@/store";
import { cn } from "@/lib/utils";
import type { WasteReason } from "@/types";

const REASONS: WasteReason[] = ["未售出", "过期", "损坏", "其他"];

export default function Waste() {
  const {
    products,
    wasteRecords,
    addWasteRecord,
    deleteWasteRecord,
    getProductCost,
    getProductStock,
    canAddWaste,
  } = useBakeryStore();

  const [date, setDate] = useState(todayStr());
  const [filterDate, setFilterDate] = useState<string>("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    productId: "",
    quantity: "",
    reason: "未售出" as WasteReason,
  });
  const [errorMsg, setErrorMsg] = useState("");

  const productStock = getProductStock(date);
  const stockMap = useMemo(() => {
    const m = new Map<string, { produced: number; stock: number; wasted: number }>();
    productStock.forEach((s) =>
      m.set(s.product.id, { produced: s.produced, stock: s.stock, wasted: s.wasted })
    );
    return m;
  }, [productStock]);

  const handleSubmit = () => {
    if (!form.productId || !form.quantity || parseInt(form.quantity) <= 0) return;
    const qty = parseInt(form.quantity);

    if (!canAddWaste(date, form.productId, qty)) {
      const stock = stockMap.get(form.productId)?.stock || 0;
      setErrorMsg(`库存不足！当前成品库存只有 ${stock} 个`);
      return;
    }

    const success = addWasteRecord({
      date,
      productId: form.productId,
      quantity: qty,
      reason: form.reason,
    });

    if (success) {
      setForm({ productId: "", quantity: "", reason: "未售出" });
      setShowForm(false);
      setErrorMsg("");
    } else {
      setErrorMsg("记录失败，请检查库存");
    }
  };

  const filteredRecords = useMemo(() => {
    let records = [...wasteRecords];
    if (filterDate !== "all") {
      records = records.filter((r) => r.date === filterDate);
    }
    return records.sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [wasteRecords, filterDate]);

  const todayWaste = useMemo(() => {
    return wasteRecords.filter((w) => w.date === date);
  }, [wasteRecords, date]);

  const todayTotalCost = todayWaste.reduce(
    (s, w) => s + getProductCost(w.productId) * w.quantity,
    0
  );

  const monthPrefix = date.slice(0, 7);
  const monthWaste = wasteRecords.filter((w) => w.date.startsWith(monthPrefix));
  const monthTotalCost = monthWaste.reduce(
    (s, w) => s + getProductCost(w.productId) * w.quantity,
    0
  );
  const monthTotalQty = monthWaste.reduce((s, w) => s + w.quantity, 0);

  const reasonBadge = (reason: string) => {
    const map: Record<string, string> = {
      未售出: "bg-caramel-50 text-caramel-700 border-caramel-200",
      过期: "bg-tomato-50 text-tomato-700 border-tomato-200",
      损坏: "bg-wheat-50 text-wheat-700 border-wheat-300",
      其他: "bg-caramel-50 text-caramel-600 border-caramel-200",
    };
    return map[reason] || map["其他"];
  };

  const uniqueDates = [...new Set(wasteRecords.map((w) => w.date))].sort().reverse();

  const currentStock = stockMap.get(form.productId)?.stock || 0;
  const currentQty = parseInt(form.quantity) || 0;
  const isOverStock = form.productId && currentQty > currentStock;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-caramel-900">损耗记录</h3>
          <p className="text-sm text-caramel-500 mt-1">
            记录每日未售出或损耗的产品，统计浪费金额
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
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus className="w-4 h-4" />
            记录损耗
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card !p-4 bg-gradient-to-br from-tomato-50 to-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-tomato-600">今日损耗</span>
            <div className="w-8 h-8 rounded-lg bg-tomato-100 flex items-center justify-center">
              <AlertCircle className="w-4 h-4 text-tomato-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-tomato-600">
            {todayWaste.reduce((s, w) => s + w.quantity, 0)}
            <span className="text-sm font-normal ml-1 text-tomato-400">个</span>
          </p>
          <p className="text-xs text-tomato-500 mt-1">损失 ¥{todayTotalCost.toFixed(2)}</p>
        </div>

        <div className="card !p-4 bg-gradient-to-br from-caramel-500/10 to-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-caramel-600">本月损耗</span>
            <div className="w-8 h-8 rounded-lg bg-caramel-100 flex items-center justify-center">
              <Trash2 className="w-4 h-4 text-caramel-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-caramel-800">
            {monthTotalQty}
            <span className="text-sm font-normal ml-1 text-caramel-500">个</span>
          </p>
          <p className="text-xs text-caramel-500 mt-1">损失 ¥{monthTotalCost.toFixed(2)}</p>
        </div>

        <div className="card !p-4 bg-gradient-to-br from-matcha-50 to-white col-span-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-matcha-600">今日成品库存</span>
            <div className="w-8 h-8 rounded-lg bg-matcha-100 flex items-center justify-center">
              <PackageCheck className="w-4 h-4 text-matcha-600" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {productStock
              .filter((s) => s.produced > 0)
              .map((s) => (
                <div
                  key={s.product.id}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-matcha-100"
                >
                  <span className="text-base">{s.product.emoji}</span>
                  <span className="text-sm font-medium text-caramel-700">
                    {s.stock}
                  </span>
                  <span className="text-xs text-caramel-400">/ {s.produced}</span>
                </div>
              ))}
            {productStock.filter((s) => s.produced > 0).length === 0 && (
              <span className="text-sm text-caramel-400">今日暂无生产记录</span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 card">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h4 className="font-bold text-caramel-900">损耗记录列表</h4>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-caramel-500" />
              <select
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="input-field !py-1.5 !w-auto text-sm"
              >
                <option value="all">全部日期</option>
                {uniqueDates.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-3xl bg-matcha-50 flex items-center justify-center text-5xl">
                🌱
              </div>
              <p className="text-lg font-semibold text-matcha-700 mb-1">
                暂无损耗记录
              </p>
              <p className="text-sm text-caramel-500">
                今天的产品应该都能卖光！加油～
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto scrollbar-thin rounded-2xl border border-caramel-100">
              <table className="w-full">
                <thead>
                  <tr className="bg-caramel-50 text-left text-xs font-medium text-caramel-600 uppercase tracking-wider">
                    <th className="px-5 py-3.5">日期</th>
                    <th className="px-5 py-3.5">产品</th>
                    <th className="px-5 py-3.5">数量</th>
                    <th className="px-5 py-3.5">原因</th>
                    <th className="px-5 py-3.5">单位成本</th>
                    <th className="px-5 py-3.5">损失金额</th>
                    <th className="px-5 py-3.5 w-12"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-caramel-50">
                  {filteredRecords.map((w) => {
                    const p = products.find((x) => x.id === w.productId);
                    const unitCost = getProductCost(w.productId);
                    return (
                      <tr key={w.id} className="group hover:bg-cream-50/50">
                        <td className="px-5 py-3.5 text-sm text-caramel-600">
                          {w.date}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{p?.emoji}</span>
                            <span className="font-medium text-caramel-800">
                              {p?.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="font-bold text-tomato-600">
                            -{w.quantity}个
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={cn("badge border", reasonBadge(w.reason))}>
                            {w.reason}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-caramel-600 text-sm">
                          ¥{unitCost.toFixed(2)}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="font-bold text-caramel-800">
                            ¥{(unitCost * w.quantity).toFixed(2)}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <button
                            onClick={() => {
                              if (confirm("确定删除这条记录？")) deleteWasteRecord(w.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-caramel-400 hover:text-tomato-500 hover:bg-tomato-50 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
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
          <h4 className="font-bold text-caramel-900 mb-4">本月产品损耗排行</h4>
          <div className="space-y-3">
            {products
              .map((p) => {
                const qty = monthWaste
                  .filter((w) => w.productId === p.id)
                  .reduce((s, w) => s + w.quantity, 0);
                const cost = qty * getProductCost(p.id);
                return { ...p, qty, cost };
              })
              .filter((p) => p.qty > 0)
              .sort((a, b) => b.cost - a.cost)
              .map((p, idx) => {
                const max = Math.max(
                  ...products.map((pp) =>
                    monthWaste
                      .filter((w) => w.productId === pp.id)
                      .reduce((s, w) => s + w.quantity * getProductCost(pp.id), 0)
                  )
                );
                return (
                  <div key={p.id} className="p-3 rounded-xl bg-gradient-to-br from-tomato-50/60 to-white border border-tomato-100">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{p.emoji}</span>
                        <span className="font-medium text-caramel-800 text-sm">
                          {p.name}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-tomato-600 bg-white px-2 py-0.5 rounded-md">
                        #{idx + 1}
                      </span>
                    </div>
                    <div className="h-2 bg-white rounded-full overflow-hidden mb-1.5">
                      <div
                        className="h-full bg-gradient-to-r from-tomato-400 to-tomato-500 rounded-full"
                        style={{ width: `${(p.cost / (max || 1)) * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-caramel-500">{p.qty}个</span>
                      <span className="font-semibold text-caramel-700">
                        ¥{p.cost.toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })}
            {products.filter((p) => {
              const qty = monthWaste
                .filter((w) => w.productId === p.id)
                .reduce((s, w) => s + w.quantity, 0);
              return qty === 0;
            }).length === products.length && (
              <div className="py-8 text-center text-caramel-400 text-sm">
                本月零损耗，经营有道！🎉
              </div>
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-caramel-900/40 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl animate-slide-up">
            <div className="px-7 py-5 border-b border-caramel-100">
              <h3 className="text-xl font-bold text-caramel-900">记录损耗</h3>
              <p className="text-sm text-caramel-500 mt-0.5">{date}</p>
            </div>
            <div className="p-7 space-y-5">
              <div>
                <label className="block text-sm font-medium text-caramel-700 mb-1.5">
                  选择产品
                </label>
                <select
                  value={form.productId}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, productId: e.target.value }));
                    setErrorMsg("");
                  }}
                  className="input-field"
                >
                  <option value="">请选择产品...</option>
                  {products.map((p) => {
                    const s = stockMap.get(p.id);
                    const stock = s?.stock || 0;
                    const produced = s?.produced || 0;
                    return (
                      <option key={p.id} value={p.id}>
                        {p.emoji} {p.name}（库存 {stock}/{produced}个）
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-caramel-700 mb-1.5">
                  损耗数量
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.quantity}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, quantity: e.target.value }));
                    setErrorMsg("");
                  }}
                  placeholder="输入数量..."
                  className={`input-field ${isOverStock ? "!border-tomato-400 !ring-tomato-100" : ""}`}
                />
                {form.productId && (
                  <p className="text-xs text-caramel-500 mt-1.5">
                    当前成品库存：<b className="text-matcha-600">{currentStock}</b> 个
                    {currentStock > 0 && (
                      <button
                        onClick={() => setForm((f) => ({ ...f, quantity: String(currentStock) }))}
                        className="ml-2 text-caramel-500 hover:text-caramel-700 underline"
                      >
                        全部损耗
                      </button>
                    )}
                  </p>
                )}
                {isOverStock && (
                  <p className="text-xs text-tomato-600 mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    数量超过当前库存！最多可记 {currentStock} 个
                  </p>
                )}
                {form.productId && form.quantity && parseInt(form.quantity) > 0 && !isOverStock && (
                  <p className="text-xs text-tomato-600 mt-1.5">
                    预计损失金额：¥
                    {(getProductCost(form.productId) * parseInt(form.quantity)).toFixed(2)}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-caramel-700 mb-2">
                  损耗原因
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {REASONS.map((r) => (
                    <button
                      key={r}
                      onClick={() => setForm((f) => ({ ...f, reason: r }))}
                      className={cn(
                        "px-3 py-2 rounded-xl text-sm font-medium transition-all",
                        form.reason === r
                          ? "bg-caramel-600 text-white shadow-sm"
                          : "bg-caramel-50 text-caramel-700 hover:bg-caramel-100"
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-tomato-50 text-tomato-700 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {errorMsg}
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-3 px-7 py-5 border-t border-caramel-100">
              <button
                onClick={() => {
                  setShowForm(false);
                  setErrorMsg("");
                }}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={isOverStock || !form.productId || !form.quantity}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                确认记录
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
