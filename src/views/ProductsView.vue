<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { productApi } from '../api/productApi'
import { useCartStore } from '../stores/cartStore'
import type { Product, Category } from '../types/product'

const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const selectedCategoryId = ref<number | null>(null)
const searchKeyword = ref<string>('')
const loading = ref<boolean>(false)

const cartStore = useCartStore()

const cleanImageUrl = (images?: string[]) => {
  const fallback = 'https://placehold.co/400x400/1e293b/f8fafc?text=No+Image'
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
  target.src = 'https://placehold.co/400x400/1e293b/f8fafc?text=Image+Unavailable'
}

const loadData = async () => {
  loading.value = true
  try {
    const [prodData, catData] = await Promise.all([
      productApi.getProducts(24, 0),
      productApi.getCategories()
    ])
    products.value = prodData
    categories.value = catData.slice(0, 6)
  } catch (err) {
    console.error('載入失敗:', err)
  } finally {
    loading.value = false
  }
}

const handleSelectCategory = async (catId: number | null) => {
  selectedCategoryId.value = catId
  searchKeyword.value = ''
  loading.value = true
  try {
    if (catId === null) {
      products.value = await productApi.getProducts(24, 0)
    } else {
      products.value = await productApi.getProductsByCategory(catId)
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    handleSelectCategory(null)
    return
  }
  selectedCategoryId.value = null
  loading.value = true
  try {
    products.value = await productApi.searchProducts(searchKeyword.value)
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div>
    <!-- 頂部搜尋與分類導航 -->
    <div style="background: #1e293b; padding: 24px; border-radius: 16px; border: 1px solid #334155; margin-bottom: 32px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);">
      <!-- 搜尋欄 -->
      <div style="display: flex; gap: 12px; margin-bottom: 20px;">
        <input
          v-model="searchKeyword"
          @keyup.enter="handleSearch"
          type="text"
          placeholder="🔍 搜尋商品名稱..."
          style="flex: 1; padding: 12px 18px; background: #0f172a; border: 1px solid #475569; border-radius: 10px; color: #f8fafc; font-size: 15px; outline: none;"
        />
        <button
          @click="handleSearch"
          style="padding: 0 24px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; border: none; border-radius: 10px; cursor: pointer; font-weight: 700; font-size: 15px;"
        >
          搜尋
        </button>
      </div>

      <!-- 分類標籤 -->
      <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
        <button
          @click="handleSelectCategory(null)"
          :style="{
            padding: '8px 18px',
            borderRadius: '9999px',
            border: '1px solid ' + (selectedCategoryId === null ? '#10b981' : '#475569'),
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '700',
            backgroundColor: selectedCategoryId === null ? '#10b981' : '#0f172a',
            color: selectedCategoryId === null ? '#0f172a' : '#94a3b8'
          }"
        >
          全部商品
        </button>

        <button
          v-for="cat in categories"
          :key="cat.id"
          @click="handleSelectCategory(cat.id)"
          :style="{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '9999px',
            border: '1px solid ' + (selectedCategoryId === cat.id ? '#10b981' : '#475569'),
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: '700',
            backgroundColor: selectedCategoryId === cat.id ? '#10b981' : '#0f172a',
            color: selectedCategoryId === cat.id ? '#0f172a' : '#94a3b8'
          }"
        >
          <img :src="cleanImageUrl([cat.image])" @error="handleImageError" style="width: 20px; height: 20px; border-radius: 50%; object-fit: cover;" />
          {{ cat.name }}
        </button>
      </div>
    </div>

    <!-- 載入中 -->
    <div v-if="loading" style="text-align: center; padding: 80px 0; color: #94a3b8; font-size: 16px;">
      ⚡ 商品載入中...
    </div>

    <!-- 無商品 -->
    <div v-else-if="products.length === 0" style="text-align: center; padding: 80px 0; color: #94a3b8; background: #1e293b; border-radius: 16px; border: 1px solid #334155;">
      找不到符合條件的商品。
    </div>

    <!-- 商品網格 -->
    <div
      v-else
      style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 24px;"
    >
      <div
        v-for="item in products"
        :key="item.id"
        style="background: #1e293b; border: 1px solid #334155; border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between;"
      >
        <RouterLink :to="`/product/${item.id}`" style="text-decoration: none; color: inherit; display: block; padding: 16px;">
          <div style="height: 200px; width: 100%; border-radius: 12px; overflow: hidden; background: #0f172a; margin-bottom: 14px; display: flex; align-items: center; justify-content: center;">
            <img
              :src="cleanImageUrl(item.images)"
              :alt="item.title"
              @error="handleImageError"
              style="width: 100%; height: 100%; object-fit: cover;"
            />
          </div>
          <span style="display: inline-block; font-size: 11px; font-weight: 700; color: #10b981; text-transform: uppercase; margin-bottom: 6px; letter-spacing: 0.5px;">
            {{ item.category?.name || 'Item' }}
          </span>
          <h3 style="font-size: 15px; font-weight: 600; color: #f8fafc; line-height: 1.4; height: 42px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">
            {{ item.title }}
          </h3>
        </RouterLink>

        <div style="padding: 0 16px 16px 16px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
            <span style="font-size: 20px; font-weight: 800; color: #f8fafc;">${{ item.price }}</span>
          </div>

          <button
            @click="cartStore.addToCart(item)"
            style="width: 100%; padding: 10px; background: #0f172a; color: #10b981; border: 1px solid #10b981; border-radius: 10px; cursor: pointer; font-weight: 700; font-size: 14px;"
          >
            🛒 加入購物車
          </button>
        </div>
      </div>
    </div>
  </div>
</template>