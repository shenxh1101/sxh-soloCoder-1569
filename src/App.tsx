import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Recipes from "@/pages/Recipes";
import DailyPlan from "@/pages/DailyPlan";
import Purchase from "@/pages/Purchase";
import Waste from "@/pages/Waste";
import Statistics from "@/pages/Statistics";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/plan" element={<DailyPlan />} />
          <Route path="/purchase" element={<Purchase />} />
          <Route path="/waste" element={<Waste />} />
          <Route path="/stats" element={<Statistics />} />
        </Route>
      </Routes>
    </Router>
  );
}
