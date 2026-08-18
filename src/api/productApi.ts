import apiClient from './client'
import type { Product, Category } from '../types/product'

export const productApi = {
  // 取得商品列表 (預設取 24 筆)
  getProducts: (limit: number = 24, offset: number = 0): Promise<Product[]> => {
    return apiClient.get(`/products?offset=${offset}&limit=${limit}`)
  },

  // 取得單一商品詳情
  getProductById: (id: number): Promise<Product> => {
    return apiClient.get(`/products/${id}`)
  },

  // 取得所有商品分類 (包含分類縮圖與 ID)
  getCategories: (): Promise<Category[]> => {
    return apiClient.get('/categories')
  },

  // 依分類 ID 取得商品
  getProductsByCategory: (categoryId: number): Promise<Product[]> => {
    return apiClient.get(`/products/?categoryId=${categoryId}`)
  },

  // 關鍵字搜尋商品
  searchProducts: (title: string): Promise<Product[]> => {
    return apiClient.get(`/products/?title=${encodeURIComponent(title)}`)
  }
}