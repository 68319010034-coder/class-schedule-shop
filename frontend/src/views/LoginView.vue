<template>
  <div class="container d-flex justify-content-center align-items-center min-vh-100 py-4">
    <div class="card shadow border-0" style="width: 100%; max-width: 440px; border-top: 5px solid #800000 !important;">
      <div class="card-body p-4">
        <div class="text-center mb-4">
          <img src="/logo.png" alt="ตราวิทยาลัยเทคนิคสว่างแดนดิน" width="115" height="115" class="mb-3 rounded-circle shadow-sm bg-white" />
          <h5 class="fw-bold mb-1" style="color: #800000;">วิทยาลัยเทคนิคสว่างแดนดิน</h5>
          <p class="text-muted mb-0">ระบบจัดตารางเรียนและตารางสอน</p>
        </div>

        <div v-if="error" class="alert alert-danger py-2">{{ error }}</div>

        <form @submit.prevent="handleLogin">
          <div class="mb-3">
            <label class="form-label">ชื่อผู้ใช้งาน (Username)</label>
            <input v-model="username" type="text" class="form-control" required placeholder="เช่น superadmin, admin, teacher1, student1" />
          </div>
          <div class="mb-3">
            <label class="form-label">รหัสผ่าน (Password)</label>
            <input v-model="password" type="password" class="form-control" required placeholder="รหัสเริ่มต้น: 123456" />
          </div>
          <button type="submit" class="btn text-white w-100 py-2 fw-bold" style="background-color: #800000;">
            <i class="bi bi-box-arrow-in-right me-1"></i> เข้าสู่ระบบ
          </button>
        </form>

        <div class="mt-4 p-2 bg-light rounded small text-muted">
          <strong>บัญชีทดสอบ (รหัสผ่าน <code>123456</code> ทุกบัญชี):</strong><br>
          • <code>superadmin</code> (สิทธิ์สูงสุด)<br>
          • <code>admin</code> (ผู้จัดตาราง)<br>
          • <code>teacher1</code> (ผู้สอน - staff)<br>
          • <code>student1</code> (ผู้เรียน - customer)
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const username = ref('')
const password = ref('')
const error = ref('')
const auth = useAuthStore()
const router = useRouter()

const handleLogin = async () => {
  try {
    error.value = ''
    await auth.login(username.value, password.value)
    router.push('/')
  } catch (err) {
    error.value = err.response?.data?.message || 'เข้าสู่ระบบไม่สำเร็จ'
  }
}
</script>