<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { productApi } from '../api/productApi'
import { useCartStore } from '../stores/cartStore'
import type { Product } from '../types/product'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()

const productId = Number(route.params.id)
const product = ref<Product | null>(null)
const selectedImage = ref<string>('')
const loading = ref<boolean>(false)
const buyQuantity = ref<number>(1)

const cleanImageUrl = (url?: string) => {
  const fallback = 'https://placehold.co/600x600/1e293b/f8fafc?text=No+Image'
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
  target.src = 'https://placehold.co/600x600/1e293b/f8fafc?text=Image+Unavailable'
}

const fetchDetail = async () => {
  loading.value = true
  try {
    product.value = await productApi.getProductById(productId)
    if (product.value?.images?.length) {
      selectedImage.value = cleanImageUrl(product.value.images[0])
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  if (product.value) {
    cartStore.addToCart(product.value, buyQuantity.value)
    alert('已成功加入購物車！')
  }
}

onMounted(() => {
  fetchDetail()
})
</script>

<template>
  <div style="background: #1e293b; padding: 36px; border-radius: 20px; border: 1px solid #334155; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.4);">
    <button
      @click="router.push('/')"
      style="margin-bottom: 28px; padding: 8px 18px; background: #0f172a; color: #94a3b8; border: 1px solid #475569; border-radius: 8px; cursor: pointer; font-weight: 600;"
    >
      ⬅️ 返回商品清單
    </button>

    <div v-if="loading" style="padding: 60px; text-align: center; color: #94a3b8;">
      ⚡ 商品詳情載入中...
    </div>

    <div v-else-if="product" style="display: flex; gap: 48px; flex-wrap: wrap;">
      <!-- 左側主圖與縮圖切換區 -->
      <div style="flex: 1; min-width: 280px;">
        <div style="width: 100%; height: 380px; background: #0f172a; border-radius: 16px; overflow: hidden; display: flex; align-items: center; justify-content: center; border: 1px solid #334155; margin-bottom: 16px;">
          <img
            :src="selectedImage"
            :alt="product.title"
            @error="handleImageError"
            style="width: 100%; height: 100%; object-fit: cover;"
          />
        </div>
        <!-- 多圖預覽列 -->
        <div v-if="product.images.length > 1" style="display: flex; gap: 10px; overflow-x: auto;">
          <img
            v-for="(img, idx) in product.images"
            :key="idx"
            :src="cleanImageUrl(img)"
            @click="selectedImage = cleanImageUrl(img)"
            @error="handleImageError"
            :style="{
              width: '64px',
              height: '64px',
              borderRadius: '8px',
              objectFit: 'cover',
              cursor: 'pointer',
              border: selectedImage === cleanImageUrl(img) ? '2px solid #10b981' : '1px solid #475569'
            }"
          />
        </div>
      </div>

      <!-- 右側商品詳細資訊 -->
      <div style="flex: 1.2; min-width: 280px; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <span style="font-size: 12px; color: #10b981; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
            {{ product.category?.name }}
          </span>
          <h1 style="font-size: 26px; font-weight: 800; color: #f8fafc; margin: 8px 0 16px 0; line-height: 1.3;">
            {{ product.title }}
          </h1>
          <p style="color: #94a3b8; line-height: 1.7; margin-bottom: 24px; font-size: 15px;">
            {{ product.description }}
          </p>
        </div>

        <div>
          <div style="font-size: 32px; font-weight: 800; color: #f8fafc; margin-bottom: 24px;">
            ${{ product.price }}
          </div>

          <div style="display: flex; gap: 16px; align-items: center;">
            <div style="display: flex; background: #0f172a; border: 1px solid #475569; border-radius: 10px; overflow: hidden;">
              <button
                @click="buyQuantity > 1 && buyQuantity--"
                style="padding: 10px 16px; border: none; background: transparent; color: #f8fafc; cursor: pointer; font-size: 16px;"
              >
                -
              </button>
              <span style="padding: 10px 16px; color: #f8fafc; font-weight: 700;">{{ buyQuantity }}</span>
              <button
                @click="buyQuantity++"
                style="padding: 10px 16px; border: none; background: transparent; color: #f8fafc; cursor: pointer; font-size: 16px;"
              >
                +
              </button>
            </div>

            <button
              @click="handleAdd"
              style="flex: 1; padding: 12px 28px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; border: none; border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer;"
            >
              🛒 加入購物車
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>