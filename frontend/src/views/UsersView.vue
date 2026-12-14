<template>
  <div class="container pb-5">
    <div class="card shadow-sm border-0 mb-4">
      <div class="card-header bg-white fw-bold"><i class="bi bi-person-plus me-1"></i> เพิ่มผู้ใช้งานระบบ</div>
      <div class="card-body">
        <div v-if="err" class="alert alert-danger py-2">{{ err }}</div>
        <form @submit.prevent="addUser" class="row g-2">
          <div class="col-md-2"><input v-model="form.username" class="form-control" placeholder="Username" required /></div>
          <div class="col-md-2"><input v-model="form.password" type="password" class="form-control" placeholder="Password" required /></div>
          <div class="col-md-3"><input v-model="form.full_name" class="form-control" placeholder="ชื่อ-นามสกุล" required /></div>
          <div class="col-md-2">
            <select v-model="form.role" class="form-select">
              <option v-if="auth.isSuperAdmin" value="SuperAdmin">SuperAdmin</option>
              <option v-if="auth.isSuperAdmin" value="Admin">Admin</option>
              <option value="staff">staff (ผู้สอน)</option>
              <option value="customer">customer (ผู้เรียน)</option>
            </select>
          </div>
          <div class="col-md-2"><input v-model="form.student_group" class="form-control" placeholder="กลุ่มเรียน (ถ้ามี)" /></div>
          <div class="col-md-1"><button class="btn btn-primary w-100">เพิ่ม</button></div>
        </form>
      </div>
    </div>

    <div class="card shadow-sm border-0">
      <div class="card-body table-responsive">
        <table class="table align-middle">
          <thead class="table-light">
            <tr><th>Username</th><th>ชื่อ-นามสกุล</th><th>สิทธิ์ (Role)</th><th>กลุ่มเรียน</th><th>จัดการ</th></tr>
          </thead>
          <tbody>
            <tr v-for="u in users" :key="u.id">
              <td>{{ u.username }}</td>
              <td>{{ u.full_name }}</td>
              <td><span class="badge bg-primary">{{ u.role }}</span></td>
              <td>{{ u.student_group || '-' }}</td>
              <td>
                <button v-if="u.id !== auth.user.id" class="btn btn-sm btn-outline-danger" @click="delUser(u.id)">
                  <i class="bi bi-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const auth = useAuthStore()

const users = ref([])
const err = ref('')
const form = ref({ username: '', password: '', full_name: '', role: 'staff', student_group: '' })

const loadUsers = async () => {
  users.value = (await axios.get(`${API_URL}/users`, auth.getAuthHeaders())).data
}

const addUser = async () => {
  try {
    err.value = ''
    await axios.post(`${API_URL}/users`, form.value, auth.getAuthHeaders())
    form.value = { username: '', password: '', full_name: '', role: 'staff', student_group: '' }
    loadUsers()
  } catch (e) {
    err.value = e.response?.data?.message || 'เกิดข้อผิดพลาด'
  }
}

const delUser = async (id) => {
  if (!confirm('ยืนยันการลบผู้ใช้นี้?')) return
  await axios.delete(`${API_URL}/users/${id}`, auth.getAuthHeaders())
  loadUsers()
}

onMounted(loadUsers)
</script>
