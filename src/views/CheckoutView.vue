<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { loadStripe, type Stripe, type StripeCardElement } from '@stripe/stripe-js'
import { useCartStore } from '../stores/cartStore'

const router = useRouter()
const cartStore = useCartStore()

// 官方公開測試金鑰
const STRIPE_PK = 'pk_test_TYooMQauvdEDq54NiTphI7jx'

// 支付方式切換: 'stripe' | 'linepay' | 'atm'
const paymentMethod = ref<'stripe' | 'linepay' | 'atm'>('stripe')

// 流程狀態控制: 'input' (填表) | 'linepay_modal' (LINE Pay 畫面) | 'atm_bill' (ATM/超商繳費單) | 'success' (完成)
const step = ref<'input' | 'linepay_modal' | 'atm_bill' | 'success'>('input')

const cardHolder = ref('')
const isProcessing = ref(false)
const errorMessage = ref('')
const resultDetails = ref<{ type: string; info: string }>({ type: '', info: '' })

// 結帳金額鎖定 (避免清空購物車後金額變 0)
const checkoutAmount = ref('0.00')

// ATM / 超商模擬資料
const atmBankName = '台灣企銀 (050)'
const atmAccount = ref('')
const cvsCode = ref('')
const expireDateStr = ref('')

let stripe: Stripe | null = null
let cardElement: StripeCardElement | null = null

// 初始化並掛載 Stripe Element
const initStripe = async () => {
  await nextTick()
  const mountPoint = document.getElementById('stripe-card-element')
  if (!mountPoint) return

  if (cardElement) {
    cardElement.destroy()
    cardElement = null
  }

  try {
    if (!stripe) {
      stripe = await loadStripe(STRIPE_PK)
    }
    if (!stripe) {
      errorMessage.value = 'Stripe SDK 載入失敗'
      return
    }

    const elements = stripe.elements()
    cardElement = elements.create('card', {
      hidePostalCode: true,
      style: {
        base: {
          color: '#f8fafc',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '16px',
          '::placeholder': { color: '#64748b' },
          iconColor: '#10b981'
        },
        invalid: {
          color: '#f87171',
          iconColor: '#f87171'
        }
      }
    })
    cardElement.mount('#stripe-card-element')
  } catch (err) {
    console.error('Stripe 掛載失敗:', err)
  }
}

// 切換付款方式
const switchMethod = (method: 'stripe' | 'linepay' | 'atm') => {
  paymentMethod.value = method
  errorMessage.value = ''
  if (method === 'stripe') {
    initStripe()
  } else if (cardElement) {
    cardElement.destroy()
    cardElement = null
  }
}

onMounted(() => {
  checkoutAmount.value = cartStore.totalPrice
  initStripe()
})

onUnmounted(() => {
  if (cardElement) {
    cardElement.destroy()
  }
})

// 點擊送出付款
const handlePay = async () => {
  errorMessage.value = ''
  checkoutAmount.value = cartStore.totalPrice

  // 1. Stripe 信用卡模式
  if (paymentMethod.value === 'stripe') {
    if (!stripe || !cardElement) {
      errorMessage.value = 'Stripe 模組未就緒'
      return
    }
    if (!cardHolder.value.trim()) {
      errorMessage.value = '請填寫持卡人英文姓名'
      return
    }

    isProcessing.value = true
    try {
      const { paymentMethod: pm, error } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: { name: cardHolder.value }
      })

      if (error) {
        errorMessage.value = error.message || '信用卡授權失敗'
      } else if (pm) {
        resultDetails.value = {
          type: 'Stripe 雲端信用卡',
          info: `PaymentMethod ID: ${pm.id}`
        }
        cartStore.clearCart()
        step.value = 'success'
      }
    } catch (err: unknown) {
      errorMessage.value = err instanceof Error ? err.message : '連線異常'
    } finally {
      isProcessing.value = false
    }
  }
  // 2. 進入 LINE Pay 專屬收銀台
  else if (paymentMethod.value === 'linepay') {
    step.value = 'linepay_modal'
  }
  // 3. 產生 ATM / 超商繳費單
  else if (paymentMethod.value === 'atm') {
    const randomAccount = Math.floor(10000000000000 + Math.random() * 90000000000000).toString()
    atmAccount.value = `${randomAccount.slice(0, 4)}-${randomAccount.slice(4, 8)}-${randomAccount.slice(8, 12)}-${randomAccount.slice(12, 14)}`
    cvsCode.value = `NW${Date.now().toString().slice(-8)}`
    
    const d = new Date()
    d.setDate(d.getDate() + 3)
    expireDateStr.value = `${d.getFullYear()}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getDate().toString().padStart(2, '0')} 23:59`
    
    cartStore.clearCart()
    step.value = 'atm_bill'
  }
}

// 模擬 LINE Pay 完成付款
const confirmLinePay = () => {
  isProcessing.value = true
  setTimeout(() => {
    isProcessing.value = false
    resultDetails.value = {
      type: 'LINE Pay 行動支付',
      info: `LINE Pay 交易序號: LP${Date.now()}`
    }
    cartStore.clearCart()
    step.value = 'success'
  }, 1200)
}

// 複製文字小工具
const copyText = (text: string) => {
  navigator.clipboard.writeText(text)
  alert(`已複製到剪貼簿：${text}`)
}
</script>

<template>
  <div style="max-width: 760px; margin: 0 auto;">

    <!-- 🟢 畫面 1: LINE Pay 擬真收銀台 -->
    <div
      v-if="step === 'linepay_modal'"
      style="background: #ffffff; color: #111827; border-radius: 20px; padding: 36px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);"
    >
      <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #00c300; padding-bottom: 16px; margin-bottom: 24px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <div style="background: #00c300; color: #ffffff; font-weight: 900; padding: 4px 10px; border-radius: 6px; font-size: 16px;">
            LINE Pay
          </div>
          <span style="font-size: 18px; font-weight: 800; color: #111827;">線上快速結帳</span>
        </div>
        <span style="color: #ef4444; font-size: 13px; font-weight: 700;">⏱️ 剩餘時間: 19:58</span>
      </div>

      <div style="display: flex; gap: 32px; flex-wrap: wrap; align-items: center;">
        <!-- QR Code 掃描區 -->
        <div style="flex: 1; min-width: 220px; text-align: center; background: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0;">
          <div style="font-size: 14px; font-weight: 700; color: #475569; margin-bottom: 12px;">使用手機 LINE 掃碼付款</div>
          <!-- 模擬 QR Code -->
          <div style="width: 160px; height: 160px; margin: 0 auto 12px auto; background: #ffffff; border: 2px solid #cbd5e1; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 64px;">
            📱
          </div>
          <div style="font-size: 12px; color: #94a3b8;">開啟 LINE ➔「錢包」➔「掃碼」</div>
        </div>

        <!-- 訂單明細與確認付款 -->
        <div style="flex: 1.2; min-width: 240px;">
          <div style="background: #f1f5f9; padding: 18px; border-radius: 12px; margin-bottom: 20px;">
            <div style="font-size: 13px; color: #64748b; margin-bottom: 6px;">商店名稱：✨ Platzi Store</div>
            <div style="font-size: 13px; color: #64748b; margin-bottom: 12px;">訂單編號：ORD{{ Date.now().toString().slice(-8) }}</div>
            <div style="font-size: 14px; color: #334155; display: flex; justify-content: space-between; font-weight: 700;">
              <span>應付金額</span>
              <span style="font-size: 22px; color: #00c300;">${{ checkoutAmount }}</span>
            </div>
          </div>

          <button
            @click="confirmLinePay"
            :disabled="isProcessing"
            style="width: 100%; padding: 14px; background: #00c300; color: #ffffff; border: none; border-radius: 10px; font-weight: 800; font-size: 16px; cursor: pointer; margin-bottom: 10px; transition: opacity 0.2s;"
          >
            {{ isProcessing ? '⚡ LINE Pay 扣款授權中...' : '📱 模擬手機完成付款' }}
          </button>

          <button
            @click="step = 'input'"
            style="width: 100%; padding: 10px; background: transparent; color: #64748b; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 13px; cursor: pointer;"
          >
            取消並返回選擇其他付款方式
          </button>
        </div>
      </div>
    </div>

    <!-- 🏪 畫面 2: ATM 虛擬帳號 / 超商繳費單 -->
    <div
      v-else-if="step === 'atm_bill'"
      style="background: #1e293b; color: #f8fafc; border-radius: 20px; padding: 36px; border: 1px solid #334155; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.4);"
    >
      <div style="text-align: center; margin-bottom: 24px;">
        <div style="font-size: 48px; margin-bottom: 10px;">📋</div>
        <h2 style="font-size: 22px; font-weight: 800; color: #10b981; margin-bottom: 6px;">訂單已成立！請完成繳費</h2>
        <p style="color: #94a3b8; font-size: 14px;">請於期限前透過 ATM 或全台超商多媒體機台完成付款。</p>
      </div>

      <!-- 繳費總額卡片 -->
      <div style="background: #0f172a; padding: 16px 20px; border-radius: 12px; border: 1px solid #334155; display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
        <span style="color: #94a3b8; font-size: 14px;">應繳總金額</span>
        <span style="font-size: 26px; font-weight: 800; color: #10b981;">${{ checkoutAmount }}</span>
      </div>

      <!-- 方案 A: 實體 / 網路 ATM 轉帳 -->
      <div style="background: #0f172a; border: 1px solid #475569; border-radius: 14px; padding: 20px; margin-bottom: 20px;">
        <div style="font-size: 15px; font-weight: 800; color: #38bdf8; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
          <span>🏧 方式一：ATM 虛擬帳號轉帳</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 14px;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: #94a3b8;">收款銀行：</span>
            <span style="font-weight: 700;">{{ atmBankName }}</span>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="color: #94a3b8;">轉帳帳號：</span>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-family: monospace; font-size: 16px; font-weight: 800; color: #f8fafc;">{{ atmAccount }}</span>
              <button @click="copyText(atmAccount)" style="padding: 3px 8px; background: #334155; color: #38bdf8; border: none; border-radius: 4px; font-size: 11px; cursor: pointer;">複製</button>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: #94a3b8;">繳費截止時間：</span>
            <span style="color: #fbbf24; font-weight: 700;">{{ expireDateStr }}</span>
          </div>
        </div>
      </div>

      <!-- 方案 B: 超商機台代碼繳費 -->
      <div style="background: #0f172a; border: 1px solid #475569; border-radius: 14px; padding: 20px; margin-bottom: 28px;">
        <div style="font-size: 15px; font-weight: 800; color: #fb923c; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
          <span>🏪 方式二：四大超商代碼繳費 (7-11 / 全家 / 萊爾富 / OK)</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="color: #94a3b8;">超商繳費代碼：</span>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-family: monospace; font-size: 18px; font-weight: 800; color: #fb923c; letter-spacing: 1px;">{{ cvsCode }}</span>
              <button @click="copyText(cvsCode)" style="padding: 3px 8px; background: #334155; color: #fb923c; border: none; border-radius: 4px; font-size: 11px; cursor: pointer;">複製</button>
            </div>
          </div>
          <div style="color: #94a3b8; font-size: 12px; margin-top: 4px;">
            請至超商機台（ibon / FamiPort 等）選擇「代碼繳費」並輸入此代碼列印繳費單至櫃檯付款。
          </div>
        </div>
      </div>

      <button
        @click="router.push('/')"
        style="width: 100%; padding: 14px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; border: none; border-radius: 10px; font-weight: 800; font-size: 15px; cursor: pointer;"
      >
        已記下資訊，返回商品首頁
      </button>
    </div>

    <!-- 🎉 畫面 3: 付款完成通知畫面 -->
    <div
      v-else-if="step === 'success'"
      style="background: #1e293b; padding: 40px; border-radius: 20px; border: 1px solid #334155; text-align: center; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.4);"
    >
      <div style="font-size: 56px; margin-bottom: 16px;">🎉</div>
      <h2 style="font-size: 24px; font-weight: 800; color: #10b981; margin-bottom: 12px;">付款授權成功！</h2>
      <p style="color: #94a3b8; margin-bottom: 16px;">
        付款方式：<strong style="color: #f8fafc;">{{ resultDetails.type }}</strong>
      </p>
      
      <div style="background: #0f172a; border: 1px solid #334155; padding: 14px; border-radius: 8px; font-family: monospace; font-size: 13px; color: #38bdf8; word-break: break-all; margin-bottom: 24px;">
        {{ resultDetails.info }}
      </div>

      <button
        @click="router.push('/')"
        style="padding: 12px 28px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; border: none; border-radius: 10px; font-weight: 700; cursor: pointer;"
      >
        返回商品首頁
      </button>
    </div>

    <!-- 💳 畫面 4: 付款方式選擇與輸入表單 (預設) -->
    <div
      v-else
      style="background: #1e293b; padding: 36px; border-radius: 20px; border: 1px solid #334155; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.4);"
    >
      <h2 style="font-size: 22px; font-weight: 800; color: #f8fafc; margin-bottom: 24px;">
        💳 選擇付款方式
      </h2>

      <!-- 付款方式 Tab 選單 -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 28px;">
        <button
          type="button"
          @click="switchMethod('stripe')"
          :style="{
            padding: '14px 10px',
            borderRadius: '12px',
            border: '2px solid ' + (paymentMethod === 'stripe' ? '#10b981' : '#334155'),
            background: paymentMethod === 'stripe' ? '#0f172a' : '#1e293b',
            color: paymentMethod === 'stripe' ? '#10b981' : '#94a3b8',
            cursor: 'pointer',
            fontWeight: '700',
            fontSize: '14px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px'
          }"
        >
          <span style="font-size: 20px;">💳</span>
          Stripe 信用卡
        </button>

        <button
          type="button"
          @click="switchMethod('linepay')"
          :style="{
            padding: '14px 10px',
            borderRadius: '12px',
            border: '2px solid ' + (paymentMethod === 'linepay' ? '#10b981' : '#334155'),
            background: paymentMethod === 'linepay' ? '#0f172a' : '#1e293b',
            color: paymentMethod === 'linepay' ? '#10b981' : '#94a3b8',
            cursor: 'pointer',
            fontWeight: '700',
            fontSize: '14px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px'
          }"
        >
          <span style="font-size: 20px;">🟢</span>
          LINE Pay
        </button>

        <button
          type="button"
          @click="switchMethod('atm')"
          :style="{
            padding: '14px 10px',
            borderRadius: '12px',
            border: '2px solid ' + (paymentMethod === 'atm' ? '#10b981' : '#334155'),
            background: paymentMethod === 'atm' ? '#0f172a' : '#1e293b',
            color: paymentMethod === 'atm' ? '#10b981' : '#94a3b8',
            cursor: 'pointer',
            fontWeight: '700',
            fontSize: '14px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px'
          }"
        >
          <span style="font-size: 20px;">🏪</span>
          ATM / 超商
        </button>
      </div>

      <!-- 1. Stripe 信用卡表單 -->
      <div v-show="paymentMethod === 'stripe'" style="display: flex; flex-direction: column; gap: 20px;">
        <div style="background: #0f172a; border: 1px dashed #475569; padding: 12px 16px; border-radius: 10px; font-size: 13px; color: #94a3b8;">
          💡 <strong>Stripe 測試卡號：</strong><br />
          卡號填 <code style="color: #38bdf8; font-weight: 700;">4242 4242 4242 4242</code>，有效日期填未來年月（如 <code style="color: #38bdf8;">12/28</code>），CVC 填 <code style="color: #38bdf8;">123</code>。
        </div>

        <div>
          <label style="display: block; font-size: 13px; color: #94a3b8; margin-bottom: 8px;">持卡人英文姓名</label>
          <input
            v-model="cardHolder"
            type="text"
            placeholder="e.g. WANG XIAO MING"
            style="width: 100%; padding: 12px 16px; background: #0f172a; border: 1px solid #475569; border-radius: 8px; color: #f8fafc; font-size: 15px; outline: none; text-transform: uppercase;"
          />
        </div>

        <div>
          <label style="display: block; font-size: 13px; color: #94a3b8; margin-bottom: 8px;">信用卡卡號與資訊 (Stripe 加密)</label>
          <div
            id="stripe-card-element"
            style="padding: 14px 16px; background: #0f172a; border: 1px solid #475569; border-radius: 8px;"
          ></div>
        </div>
      </div>

      <!-- 2. LINE Pay 說明 -->
      <div v-if="paymentMethod === 'linepay'" style="background: #0f172a; border: 1px solid #334155; padding: 24px; border-radius: 12px; text-align: center;">
        <div style="font-size: 40px; margin-bottom: 12px;">📱</div>
        <h3 style="color: #f8fafc; font-size: 16px; margin-bottom: 8px;">LINE Pay 行動支付收銀台</h3>
        <p style="color: #94a3b8; font-size: 14px; line-height: 1.6;">
          點擊下方「前往 LINE Pay 付款」後，將開啟 LINE Pay 專屬掃碼與錢包授權畫面。
        </p>
      </div>

      <!-- 3. ATM / 超商代碼說明 -->
      <div v-if="paymentMethod === 'atm'" style="background: #0f172a; border: 1px solid #334155; padding: 24px; border-radius: 12px;">
        <h3 style="color: #f8fafc; font-size: 16px; margin-bottom: 12px;">🏧 ATM 轉帳 / 超商代碼繳費</h3>
        <ul style="color: #94a3b8; font-size: 13px; line-height: 1.8; padding-left: 20px;">
          <li>點擊下方按鈕將直接產生專屬虛擬轉帳帳號與超商繳費代碼。</li>
          <li>繳費完成後系統將自動對帳完成出貨。</li>
        </ul>
      </div>

      <!-- 錯誤提示訊息 -->
      <div v-if="errorMessage" style="color: #f87171; font-size: 14px; background: #450a0a; padding: 10px 14px; border-radius: 8px; border: 1px solid #ef444455; margin-top: 20px;">
        ⚠️ {{ errorMessage }}
      </div>

      <!-- 底部金額與按鈕 -->
      <div style="margin-top: 28px; border-top: 1px solid #334155; padding-top: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;">
        <div style="font-size: 16px; color: #94a3b8;">
          應付總額:
          <strong style="color: #10b981; font-size: 26px; margin-left: 8px; font-weight: 800;">
            ${{ cartStore.totalPrice }}
          </strong>
        </div>

        <button
          @click="handlePay"
          :disabled="isProcessing"
          style="padding: 12px 32px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; border: none; border-radius: 10px; font-weight: 800; font-size: 15px; cursor: pointer; opacity: isProcessing ? 0.6 : 1;"
        >
          <span v-if="isProcessing">⚡ 處理中...</span>
          <span v-else-if="paymentMethod === 'stripe'">送出 Stripe 雲端刷卡</span>
          <span v-else-if="paymentMethod === 'linepay'">開啟 LINE Pay 收銀台</span>
          <span v-else>取得繳費單據</span>
        </button>
      </div>
    </div>
  </div>
</template>