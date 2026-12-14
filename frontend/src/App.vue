<template>
  <div>
    <nav v-if="auth.isAuthenticated" class="navbar navbar-expand-lg navbar-dark shadow-sm mb-4" style="background-color: #800000;">
      <div class="container">
        <router-link class="navbar-brand d-flex align-items-center fw-bold" to="/">
          <img src="/logo.png" alt="ตราวิทยาลัยเทคนิคสว่างแดนดิน" width="46" height="46" class="rounded-circle bg-white me-2 shadow-sm" />
          <div class="lh-sm">
            <div style="font-size: 1.05rem;">ระบบจัดตารางเรียน-สอน</div>
            <small class="fw-normal text-warning" style="font-size: 0.8rem;">วิทยาลัยเทคนิคสว่างแดนดิน</small>
          </div>
        </router-link>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto ms-lg-3">
            <li class="nav-item">
              <router-link class="nav-link" to="/"><i class="bi bi-table me-1"></i>ตารางเรียน/สอน</router-link>
            </li>
            <li class="nav-item" v-if="auth.isAdminOrSuper">
              <router-link class="nav-link" to="/master"><i class="bi bi-book me-1"></i>รายวิชา & ห้องเรียน</router-link>
            </li>
            <li class="nav-item" v-if="auth.isAdminOrSuper">
              <router-link class="nav-link" to="/users"><i class="bi bi-people me-1"></i>จัดการผู้ใช้งาน</router-link>
            </li>
          </ul>
          <div class="d-flex align-items-center text-white mt-2 mt-lg-0">
            <span class="badge bg-warning text-dark me-2">{{ auth.user?.role }}</span>
            <span class="me-3">{{ auth.user?.full_name }}</span>
            <button class="btn btn-outline-light btn-sm" @click="handleLogout">
              <i class="bi bi-box-arrow-right"></i> ออก
            </button>
          </div>
        </div>
      </div>
    </nav>
    <router-view />
  </div>
</template>

<script setup>
import { useAuthStore } from './stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

const handleLogout = () => {
  auth.logout()
  router.push('/login')
}
</script>