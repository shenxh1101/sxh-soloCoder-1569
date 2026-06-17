## 1. 架构设计

```mermaid
flowchart TD
    A["前端 React UI"] --> B["Zustand 状态管理"]
    B --> C["LocalStorage 持久化"]
    A --> D["Recharts 图表库"]
    A --> E["Lucide React 图标"]
```

## 2. 技术描述

- 前端：React@18 + TypeScript + Vite
- 样式：TailwindCSS@3
- 状态管理：Zustand（本地存储持久化）
- 图表：Recharts
- 图标：lucide-react
- 数据存储：浏览器 LocalStorage（无需后端，单用户本地使用）
- 初始化工具：vite-init

## 3. 路由定义

| Route | 页面 | 用途 |
|-------|------|------|
| / | Dashboard | 仪表盘首页 |
| /recipes | Recipes | 配方管理 |
| /plan | DailyPlan | 每日烘焙计划 |
| /purchase | Purchase | 采购清单 |
| /waste | Waste | 损耗记录 |
| /stats | Statistics | 统计分析 |

## 4. 数据模型

### 4.1 数据模型ER图

```mermaid
erDiagram
    INGREDIENT {
        string id PK
        string name
        string unit
        float price
        float stock
        float safetyStock
    }
    
    PRODUCT {
        string id PK
        string name
        string emoji
        float salePrice
    }
    
    RECIPE_ITEM {
        string id PK
        string productId FK
        string ingredientId FK
        float quantity
    }
    
    DAILY_PLAN {
        string id PK
        string date
        string productId FK
        int planQuantity
        int actualQuantity
    }
    
    WASTE_RECORD {
        string id PK
        string date
        string productId FK
        int quantity
        string reason
        float unitCost
    }
    
    PRODUCT ||--o{ RECIPE_ITEM : contains
    INGREDIENT ||--o{ RECIPE_ITEM : used_in
    PRODUCT ||--o{ DAILY_PLAN : planned
    PRODUCT ||--o{ WASTE_RECORD : wasted
```

### 4.2 数据初始化（内置Mock数据）

**原料 (Ingredient)**：
| 名称 | 单位 | 单价(元) | 初始库存 | 安全库存 |
|------|------|----------|----------|----------|
| 高筋面粉 | kg | 6.5 | 25 | 5 |
| 低筋面粉 | kg | 7.0 | 15 | 3 |
| 白砂糖 | kg | 5.8 | 10 | 2 |
| 黄油 | kg | 45.0 | 5 | 1 |
| 鸡蛋 | 个 | 1.2 | 60 | 15 |
| 牛奶 | L | 12.0 | 8 | 2 |
| 淡奶油 | L | 38.0 | 3 | 1 |
| 酵母 | kg | 35.0 | 1 | 0.2 |

**产品配方示例**：
| 产品 | 原料 | 用量 |
|------|------|------|
| 🥐 牛角面包(1个) | 高筋面粉 | 0.08kg |
| | 黄油 | 0.03kg |
| | 白砂糖 | 0.01kg |
| | 酵母 | 0.002kg |
| | 牛奶 | 0.03L |
| | 鸡蛋 | 0.1个 |
| 🧁 纸杯蛋糕(1个) | 低筋面粉 | 0.04kg |
| | 白砂糖 | 0.03kg |
| | 黄油 | 0.02kg |
| | 鸡蛋 | 0.5个 |
| | 牛奶 | 0.02L |
| 🍞 吐司(1个450g) | 高筋面粉 | 0.25kg |
| | 白砂糖 | 0.03kg |
| | 黄油 | 0.025kg |
| | 鸡蛋 | 0.3个 |
| | 牛奶 | 0.1L |
| | 酵母 | 0.005kg |
| 🥚 蛋挞(1个) | 低筋面粉 | 0.01kg |
| | 黄油 | 0.01kg |
| | 淡奶油 | 0.05L |
| | 牛奶 | 0.03L |
| | 白砂糖 | 0.015kg |
| | 鸡蛋 | 0.25个 |
| 🍪 曲奇饼干(1个) | 低筋面粉 | 0.02kg |
| | 黄油 | 0.015kg |
| | 白砂糖 | 0.01kg |
| | 鸡蛋 | 0.08个 |

## 5. 核心计算逻辑

- **单位成本计算**：产品单位成本 = Σ(配方原料用量 × 原料单价)
- **原料需求计算**：原料总需求 = Σ(产品计划量 × 该原料配方用量)
- **损耗金额计算**：损耗金额 = 损耗数量 × 产品单位成本
- **采购建议量**：采购量 = max(0, 需求量 - 当前库存 + 安全库存)
- **毛利率估算**：毛利 = 售价 - 单位成本，毛利率 = 毛利 / 售价 × 100%
