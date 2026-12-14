<template>
  <div class="container pb-5">
    <div class="row g-4">
      <!-- จัดการรายวิชา -->
      <div class="col-md-6">
        <div class="card shadow-sm border-0">
          <div class="card-header bg-white fw-bold"><i class="bi bi-journal-bookmark me-1"></i> จัดการรายวิชา</div>
          <div class="card-body">
            <form @submit.prevent="addSubject" class="row g-2 mb-3">
              <div class="col-4"><input v-model="subForm.code" class="form-control" placeholder="รหัสวิชา" required /></div>
              <div class="col-5"><input v-model="subForm.name" class="form-control" placeholder="ชื่อวิชา" required /></div>
              <div class="col-3"><button class="btn btn-primary w-100">เพิ่ม</button></div>
            </form>
            <table class="table table-sm">
              <thead><tr><th>รหัส</th><th>ชื่อวิชา</th><th></th></tr></thead>
              <tbody>
                <tr v-for="s in subjects" :key="s.id">
                  <td>{{ s.code }}</td><td>{{ s.name }}</td>
                  <td class="text-end"><button class="btn btn-sm btn-outline-danger" @click="delSubject(s.id)"><i class="bi bi-trash"></i></button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- จัดการห้องเรียน -->
      <div class="col-md-6">
        <div class="card shadow-sm border-0">
          <div class="card-header bg-white fw-bold"><i class="bi bi-door-open me-1"></i> จัดการห้องเรียน</div>
          <div class="card-body">
            <form @submit.prevent="addRoom" class="row g-2 mb-3">
              <div class="col-4"><input v-model="roomForm.code" class="form-control" placeholder="รหัสห้อง" required /></div>
              <div class="col-5"><input v-model="roomForm.name" class="form-control" placeholder="ชื่อห้อง" required /></div>
              <div class="col-3"><button class="btn btn-primary w-100">เพิ่ม</button></div>
            </form>
            <table class="table table-sm">
              <thead><tr><th>รหัส</th><th>ชื่อห้อง</th><th></th></tr></thead>
              <tbody>
                <tr v-for="r in rooms" :key="r.id">
                  <td>{{ r.code }}</td><td>{{ r.name }}</td>
                  <td class="text-end"><button class="btn btn-sm btn-outline-danger" @click="delRoom(r.id)"><i class="bi bi-trash"></i></button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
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

const subjects = ref([])
const rooms = ref([])
const subForm = ref({ code: '', name: '', credits: 3 })
const roomForm = ref({ code: '', name: '', capacity: 40 })

const loadData = async () => {
  const h = auth.getAuthHeaders()
  subjects.value = (await axios.get(`${API_URL}/master/subjects`, h)).data
  rooms.value = (await axios.get(`${API_URL}/master/rooms`, h)).data
}

const addSubject = async () => {
  await axios.post(`${API_URL}/master/subjects`, subForm.value, auth.getAuthHeaders())
  subForm.value = { code: '', name: '', credits: 3 }
  loadData()
}
const delSubject = async (id) => {
  await axios.delete(`${API_URL}/master/subjects/${id}`, auth.getAuthHeaders())
  loadData()
}

const addRoom = async () => {
  await axios.post(`${API_URL}/master/rooms`, roomForm.value, auth.getAuthHeaders())
  roomForm.value = { code: '', name: '', capacity: 40 }
  loadData()
}
const delRoom = async (id) => {
  await axios.delete(`${API_URL}/master/rooms/${id}`, auth.getAuthHeaders())
  loadData()
}

onMounted(loadData)
</script>
