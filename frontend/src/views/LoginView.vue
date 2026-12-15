<template>
  <div class="container d-flex justify-content-center align-items-center min-vh-100 py-4">
    <div class="card shadow border-0" style="width: 100%; max-width: 440px; border-top: 5px solid #800000 !important;">
      <div class="card-body p-4">
        <div class="text-center mb-4">
          <img src="/logo.png" alt="ตราวิทยาลัยเทคนิคสว่างแดนดิน" width="115" height="115" class="mb-3 rounded-circle shadow-sm bg-white" />
          <h5 class="fw-bold mb-1" style="color: #800000;">วิทยาลัยเทคนิคสว่างแดนดิน</h5>
          <p class="text-muted mb-0">ระบบจัดตารางเรียนและตารางสอน</p>
        </div>

        <div v-if="error" class="alert alert-danger py-2 text-center">
          {{ error }}
        </div>

        <form @submit.prevent="handleLogin">
          <div class="mb-3">
            <label class="form-label fw-semibold">ชื่อผู้ใช้งาน / รหัสนักศึกษา</label>
            <input
              v-model.trim="username"
              type="text"
              class="form-control"
              required
              placeholder="กรอกชื่อผู้ใช้งาน หรือ รหัสนักศึกษา"
              autocomplete="username"
            />
          </div>

          <div class="mb-4">
            <label class="form-label fw-semibold">รหัสผ่าน (Password)</label>
            <input
              v-model="password"
              type="password"
              class="form-control"
              required
              placeholder="กรอกรหัสผ่าน"
              autocomplete="current-password"
            />
          </div>

          <button
            type="submit"
            class="btn w-100 text-white fw-semibold py-2"
            style="background-color: #800000;"
            :disabled="loading"
          >
            <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status"></span>
            {{ loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';

const username = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

const rawUrl = import.meta.env.VITE_API_URL || 'https://class-schedule-shop.onrender.com';
const API_URL = rawUrl.replace(/\/api\/?$/, '').replace(/\/$/, '');

const handleLogin = async () => {
  error.value = '';
  loading.value = true;

  try {
    const response = await axios.post(`${API_URL}/api/auth/login`, {
      username: username.value,
      password: password.value,
    });

    const { token, user } = response.data;
    if (token) localStorage.setItem('token', token);
    if (user) localStorage.setItem('user', JSON.stringify(user));

    // โหลดหน้าหลักใหม่เพื่อให้ระบบอ่านค่า token และ user จาก localStorage ทันที
    window.location.href = '/';
  } catch (err) {
    error.value = err.response?.data?.message || 'ชื่อผู้ใช้ รหัสนักศึกษา หรือรหัสผ่านไม่ถูกต้อง';
  } finally {
    loading.value = false;
  }
};
</script>
