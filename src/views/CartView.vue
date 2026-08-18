<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cartStore'

const router = useRouter()
const cartStore = useCartStore()

const cleanImageUrl = (images?: string[]) => {
  const fallback = 'https://placehold.co/100x100/0f172a/f8fafc?text=No+Image'
  if (!images || images.length === 0) return fallback
  let url = images[0]
  if (!url) return fallback
  try {
    if (url.startsWith('["') || url.startsWith('[\"')) {
      const parsed = JSON.parse(url)
      url = Array.isArray(parsed) ? parsed[0] : parsed
    }
  } catch {
    url = url || ''
    url = url.replace(/^[\["']+|[\]"']+$/g, '')
  }
  return url || fallback
}

const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.src = 'https://placehold.co/100x100/0f172a/f8fafc?text=Image+Error'
}

const handleCheckout = () => {
  router.push('/checkout')
}
</script>

<template>
  <div style="background: #1e293b; padding: 36px; border-radius: 20px; border: 1px solid #334155; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.4);">
    <h2 style="font-size: 24px; font-weight: 800; margin-bottom: 24px; color: #f8fafc;">
      🛒 我的購物車
    </h2>

    <!-- 購物車為空 -->
    <div v-if="cartStore.cartItems.length === 0" style="text-align: center; padding: 60px 0;">
      <p style="color: #94a3b8; font-size: 16px; margin-bottom: 20px;">目前購物車內沒有任何商品。</p>
      <button
        @click="router.push('/')"
        style="padding: 12px 28px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; border: none; border-radius: 10px; cursor: pointer; font-weight: 700; font-size: 15px;"
      >
        去逛逛商品
      </button>
    </div>

    <!-- 購物車清單 -->
    <div v-else>
      <div
        v-for="item in cartStore.cartItems"
        :key="item.product.id"
        style="display: flex; align-items: center; justify-content: space-between; padding: 20px 0; border-bottom: 1px solid #334155; gap: 20px; flex-wrap: wrap;"
      >
        <!-- 商品資訊 -->
        <div style="display: flex; align-items: center; gap: 16px; flex: 2; min-width: 220px;">
          <img
            :src="cleanImageUrl(item.product.images)"
            :alt="item.product.title"
            @error="handleImageError"
            style="width: 64px; height: 64px; object-fit: cover; background: #0f172a; border-radius: 10px; border: 1px solid #475569;"
          />
          <div>
            <div style="font-weight: 700; color: #f8fafc; font-size: 15px; margin-bottom: 4px; line-height: 1.3;">
              {{ item.product.title }}
            </div>
            <div style="color: #94a3b8; font-size: 13px;">單價: ${{ item.product.price }}</div>
          </div>
        </div>

        <!-- 數量增減 -->
        <div style="display: flex; align-items: center; background: #0f172a; border: 1px solid #475569; border-radius: 8px; overflow: hidden;">
          <button
            @click="cartStore.updateQuantity(item.product.id, -1)"
            style="width: 32px; height: 32px; border: none; background: transparent; color: #f8fafc; cursor: pointer; font-size: 16px;"
          >
            -
          </button>
          <span style="font-weight: 700; min-width: 36px; text-align: center; color: #f8fafc; font-size: 14px;">
            {{ item.quantity }}
          </span>
          <button
            @click="cartStore.updateQuantity(item.product.id, 1)"
            style="width: 32px; height: 32px; border: none; background: transparent; color: #f8fafc; cursor: pointer; font-size: 16px;"
          >
            +
          </button>
        </div>

        <!-- 小計與刪除 -->
        <div style="display: flex; align-items: center; gap: 20px;">
          <div style="font-weight: 800; color: #f8fafc; min-width: 80px; text-align: right; font-size: 17px;">
            ${{ (item.product.price * item.quantity).toFixed(2) }}
          </div>
          <button
            @click="cartStore.removeFromCart(item.product.id)"
            style="color: #f87171; background: #0f172a; border: 1px solid #ef444433; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 600;"
          >
            刪除
          </button>
        </div>
      </div>

      <!-- 底部結帳區 -->
      <div style="margin-top: 36px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px;">
        <button
          @click="cartStore.clearCart"
          style="padding: 10px 20px; background: #0f172a; color: #94a3b8; border: 1px solid #475569; border-radius: 8px; cursor: pointer; font-weight: 600;"
        >
          清空購物車
        </button>

        <div style="display: flex; align-items: center; gap: 24px;">
          <div style="font-size: 16px; color: #94a3b8;">
            總計 ({{ cartStore.totalCount }} 件):
            <strong style="color: #10b981; font-size: 26px; margin-left: 8px; font-weight: 800;">
              ${{ cartStore.totalPrice }}
            </strong>
          </div>
          <button
            @click="handleCheckout"
            style="padding: 12px 32px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; border: none; border-radius: 10px; font-weight: 800; font-size: 16px; cursor: pointer;"
          >
            前往結帳
          </button>
        </div>
      </div>
    </div>
  </div>
</template>