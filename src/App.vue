<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { useCartStore } from './stores/cartStore'

const cartStore = useCartStore()
</script>

<template>
  <div style="min-height: 100vh; background-color: #0f172a; color: #f8fafc; font-family: system-ui, -apple-system, sans-serif;">
    <!-- 頂部毛玻璃導航列 -->
    <header
      style="position: sticky; top: 0; z-index: 50; background: rgba(15, 23, 42, 0.85); backdrop-filter: blur(12px); border-bottom: 1px solid #334155;"
    >
      <div
        style="max-width: 1200px; margin: 0 auto; padding: 16px 24px; display: flex; justify-content: space-between; align-items: center;"
      >
        <RouterLink
          to="/"
          style="text-decoration: none; font-size: 22px; font-weight: 800; display: flex; align-items: center; gap: 8px; background: linear-gradient(135deg, #10b981 0%, #38bdf8 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;"
        >
          ✨ Platzi Store
        </RouterLink>

        <nav>
          <RouterLink
            to="/cart"
            style="text-decoration: none; background: #1e293b; color: #f8fafc; border: 1px solid #475569; padding: 8px 18px; border-radius: 9999px; font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 8px; transition: all 0.2s;"
          >
            <span>🛒 購物車</span>
            <span
              style="background: #10b981; color: #0f172a; font-size: 12px; font-weight: 800; padding: 2px 8px; border-radius: 9999px;"
            >
              {{ cartStore.totalCount }}
            </span>
          </RouterLink>
        </nav>
      </div>
    </header>

    <!-- 頁面主要內容區 -->
    <main style="max-width: 1200px; margin: 0 auto; padding: 32px 24px;">
      <RouterView />
    </main>
  </div>
</template>

<style>
/* 全域基本重置 */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
body {
  background-color: #0f172a;
}
</style>