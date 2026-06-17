import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ChefHat,
  CalendarDays,
  ShoppingCart,
  Trash2,
  BarChart3,
  Croissant,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", label: "仪表盘", icon: LayoutDashboard },
  { path: "/recipes", label: "配方管理", icon: ChefHat },
  { path: "/plan", label: "每日计划", icon: CalendarDays },
  { path: "/purchase", label: "采购清单", icon: ShoppingCart },
  { path: "/waste", label: "损耗记录", icon: Trash2 },
  { path: "/stats", label: "统计分析", icon: BarChart3 },
];

export default function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex bg-pattern-bakery">
      <aside className="w-64 bg-white/80 backdrop-blur-md border-r border-caramel-100 flex flex-col fixed h-full z-20">
        <div className="p-6 border-b border-caramel-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-caramel-500 to-caramel-700 flex items-center justify-center shadow-soft">
              <Croissant className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-caramel-900">甜蜜工坊</h1>
              <p className="text-xs text-caramel-500">烘焙管理系统</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group",
                  isActive
                    ? "bg-gradient-to-r from-caramel-600 to-caramel-700 text-white shadow-soft"
                    : "text-caramel-700 hover:bg-caramel-50 hover:text-caramel-800"
                )
              }
            >
              <item.icon
                className={cn(
                  "w-5 h-5 transition-transform group-hover:scale-110",
                  location.pathname === item.path ||
                  (item.path === "/" && location.pathname === "/")
                    ? "text-white"
                    : ""
                )}
              />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-caramel-100">
          <div className="bg-gradient-to-br from-cream-100 to-wheat-400/30 rounded-xl p-4">
            <p className="text-xs text-caramel-600 mb-1">今日提示</p>
            <p className="text-sm font-medium text-caramel-800">
              先定计划再采购，减少浪费好帮手 🌾
            </p>
          </div>
        </div>
      </aside>

      <main className="flex-1 ml-64">
        <header className="sticky top-0 z-10 bg-cream-50/80 backdrop-blur-md border-b border-caramel-100 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-caramel-900">
                {navItems.find(
                  (n) =>
                    n.path === location.pathname ||
                    (n.path === "/" && location.pathname === "/")
                )?.label || "仪表盘"}
              </h2>
              <p className="text-sm text-caramel-500 mt-0.5">
                {new Date().toLocaleDateString("zh-CN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  weekday: "long",
                })}
              </p>
            </div>
          </div>
        </header>

        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
