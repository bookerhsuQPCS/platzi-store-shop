# ✨ Platzi Store - Vue 3 Modern Dark E-Commerce App

基於 **Vue 3**、**TypeScript**、**Pinia** 與 **Platzi Fake Store REST API** 打造的現代暗夜霓虹風格電商系統，整合了 **Stripe 雲端測試信用卡**、**LINE Pay 行動收銀台** 與 **ATM / 超商代碼繳費** 等多元結帳流程。

---

## 🌟 核心特色 (Key Features)

### 🎨 現代暗夜視覺 (Modern Dark UI)
- **深色高對比主題**：採用 `#0f172a` 底色搭配 `#1e293b` 琉璃卡片與 `#10b981` 翡翠綠點綴。
- **毛玻璃導覽列 (Glassmorphism)**：固定頂部導覽，支援即時購物車品項徽章更新。

### 🛍️ 商品瀏覽與檢索 (Product Browsing)
- **Platzi REST API 串接**：支援商品清單、分頁載入與分類篩選。
- **分類圓形縮圖標籤**：動態載入 API 回傳之分類圖片頭像。
- **關鍵字全文檢索**：直接與伺服器端搜尋端點對接。
- **多圖預覽與防破圖機制**：商品詳情頁支援多角度縮圖切換，內建格式清洗與自動 Fallback 機制。

### 💳 多元金流結帳系統 (Multi-Payment Gateway)
- **Stripe 雲端信用卡 (Test Mode)**：
  - 前端整合 `@stripe/stripe-js` 官方 SDK。
  - 使用 Stripe Elements 安全沙盒輸入框，直接向 Stripe 雲端伺服器（`api.stripe.com`）請求安全 PaymentMethod Token。
  - 隱藏非必要之郵遞區號驗證（`hidePostalCode: true`），優化結帳體驗。
- **LINE Pay 行動支付**：高擬真綠色收銀台、倒數計時器與模擬手機 QR Code 掃碼流程。
- **ATM 虛擬帳號 / 超商代碼**：自動產生 14 碼虛擬轉帳帳號與超商繳費代碼，支援一鍵複製與繳費期限計算。

### 🛒 購物車狀態管理 (Pinia + LocalStorage)
- 集中管理購物車狀態，支援數量調整、單項刪除與即時總額計算。
- 獨立快取鍵值（`platzi_store_cart`），重新整理頁面購物車狀態不遺失。

---

## 🛠️ 技術架構 (Tech Stack)

| 領域 | 技術選型 |
| :--- | :--- |
| **前端框架** | Vue 3 (Composition API / `<script setup>`) |
| **開發語言** | TypeScript |
| **建置工具** | Vite |
| **狀態管理** | Pinia (with LocalStorage Sync) |
| **路由系統** | Vue Router 4 |
| **網路請求** | Axios (含 BaseURL 封裝與 Interceptor) |
| **金流 SDK** | `@stripe/stripe-js` |
| **公開 API** | [Platzi Fake Store API](https://fakeapi.platzi.com/) |

---

## 🚀 快速開始 (Quick Start)

### 1. 複製專案與安裝相依套件
```bash
git clone [https://github.com/你的帳號/platzi-store-shop.git](https://github.com/你的帳號/platzi-store-shop.git)
cd platzi-store-shop
npm install --legacy-peer-deps