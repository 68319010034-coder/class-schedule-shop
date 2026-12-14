<template>
  <div class="container pb-5">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <h4 class="fw-bold mb-0" style="color: #800000;">
        <i class="bi bi-calendar-week me-2"></i>ระบบจัดตารางเรียนและตารางสอน
      </h4>
      <button v-if="schedules.length > 0" class="btn btn-outline-dark btn-sm" @click="showPrintModal = true">
        <i class="bi bi-printer me-1"></i> ดูแบบฟอร์มตารางเรียน/สอน (ฉบับพิมพ์ A4)
      </button>
    </div>

    <!-- ส่วนฟอร์มจัดตารางเรียน / ตารางสอน (สำหรับ SuperAdmin และ Admin) -->
    <div v-if="auth.isAdminOrSuper" class="card shadow-sm border-0 mb-4">
      <div class="card-header bg-white fw-bold d-flex justify-content-between align-items-center">
        <span>
          <i class="bi" :class="editingId ? 'bi-pencil-square text-warning' : 'bi-plus-circle text-danger'"></i>
          {{ editingId ? ' แก้ไขรายการตารางเรียน / ตารางสอน' : ' จัดตารางเรียน / ตารางสอนใหม่' }}
        </span>
        <button v-if="editingId" type="button" class="btn btn-sm btn-outline-secondary" @click="cancelEdit">
          ยกเลิกการแก้ไข
        </button>
      </div>
      <div class="card-body">
        <div v-if="alertMsg" :class="'alert alert-' + alertType + ' py-2'">{{ alertMsg }}</div>
        <form @submit.prevent="saveSchedule" class="row g-3">
          <div class="col-md-4">
            <label class="form-label fw-semibold">รายวิชา</label>
            <select v-model="form.subject_id" class="form-select" required>
              <option value="" disabled>-- เลือกรายวิชา --</option>
              <option v-for="s in subjects" :key="s.id" :value="s.id">{{ s.code }} - {{ s.name }}</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">ครูผู้สอน (Staff)</label>
            <select v-model="form.teacher_id" class="form-select" required>
              <option value="" disabled>-- เลือกผู้สอน --</option>
              <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.full_name }}</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">ห้องเรียน</label>
            <select v-model="form.room_id" class="form-select" required>
              <option value="" disabled>-- เลือกห้อง --</option>
              <option v-for="r in rooms" :key="r.id" :value="r.id">{{ r.code }} ({{ r.name }})</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">กลุ่มเรียน</label>
            <input v-model="form.student_group" type="text" class="form-control" list="groupList" placeholder="เช่น ทวิ ปวส.2/3" required />
            <datalist id="groupList">
              <option v-for="g in groupOptions" :key="g" :value="g" />
            </datalist>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">วัน</label>
            <select v-model="form.day_of_week" class="form-select" required>
              <option v-for="(th, en) in dayMap" :key="en" :value="en">{{ th }}</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label fw-semibold">เวลาเริ่ม</label>
            <select v-model="form.start_time" class="form-select" required>
              <option v-for="h in hourOptions" :key="h" :value="h">{{ h.slice(0,5) }}</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label fw-semibold">เวลาสิ้นสุด</label>
            <select v-model="form.end_time" class="form-select" required>
              <option v-for="h in endHourOptions" :key="h" :value="h">{{ h.slice(0,5) }}</option>
            </select>
          </div>
          <div class="col-12 text-end">
            <button type="submit" class="btn text-white px-4" :style="{ backgroundColor: editingId ? '#d97706' : '#800000' }">
              <i class="bi bi-save me-1"></i> {{ editingId ? 'บันทึกการแก้ไข' : 'บันทึกตาราง' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ส่วนแสดงรายการตารางเรียน / ตารางสอน พร้อมตัวกรองแยกมุมมอง -->
    <div class="card shadow-sm border-0">
      <div class="card-header bg-white py-3">
        <div class="row g-2 align-items-center justify-content-between">
          <div class="col-auto d-flex align-items-center gap-2">
            <div class="btn-group btn-group-sm" role="group">
              <button
                type="button"
                class="btn"
                :class="activeTab === 'all' ? 'btn-danger' : 'btn-outline-danger'"
                @click="activeTab = 'all'; filterValue = ''"
              >
                ทั้งหมด ({{ schedules.length }})
              </button>
              <button
                type="button"
                class="btn"
                :class="activeTab === 'student' ? 'btn-danger' : 'btn-outline-danger'"
                @click="activeTab = 'student'; filterValue = groupOptions[0] || ''"
              >
                ตารางเรียน (ตามกลุ่มเรียน)
              </button>
              <button
                type="button"
                class="btn"
                :class="activeTab === 'teacher' ? 'btn-danger' : 'btn-outline-danger'"
                @click="activeTab = 'teacher'; filterValue = teacherOptions[0] || ''"
              >
                ตารางสอน (ตามครูผู้สอน)
              </button>
            </div>
          </div>

          <div class="col-auto d-flex align-items-center gap-2">
            <select v-if="activeTab === 'student'" v-model="filterValue" class="form-select form-select-sm">
              <option value="">-- ทุกกลุ่มเรียน --</option>
              <option v-for="g in groupOptions" :key="g" :value="g">{{ g }}</option>
            </select>

            <select v-if="activeTab === 'teacher'" v-model="filterValue" class="form-select form-select-sm">
              <option value="">-- ครูผู้สอนทุกคน --</option>
              <option v-for="t in teacherOptions" :key="t" :value="t">{{ t }}</option>
            </select>

            <span class="badge bg-secondary">{{ filteredSchedules.length }} รายการ</span>
          </div>
        </div>
      </div>

      <div class="card-body table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>วัน</th>
              <th>เวลา</th>
              <th>รหัสวิชา / ชื่อรายวิชา</th>
              <th>ครูผู้สอน</th>
              <th>ห้องเรียน</th>
              <th>กลุ่มเรียน</th>
              <th v-if="auth.isAdminOrSuper" class="text-center">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredSchedules.length === 0">
              <td :colspan="auth.isAdminOrSuper ? 7 : 6" class="text-center text-muted py-4">
                ยังไม่มีข้อมูลตารางเรียน/ตารางสอนในรายการนี้
              </td>
            </tr>
            <tr v-for="item in filteredSchedules" :key="item.id">
              <td><span class="badge bg-danger">{{ dayMap[item.day_of_week] }}</span></td>
              <td class="fw-bold">{{ item.start_time.slice(0,5) }} - {{ item.end_time.slice(0,5) }}</td>
              <td><strong class="text-danger">{{ item.subject_code }}</strong> - {{ item.subject_name }}</td>
              <td>{{ item.teacher_name }}</td>
              <td><span class="badge bg-light text-dark border">{{ item.room_code }}</span></td>
              <td>{{ item.student_group }}</td>
              <td v-if="auth.isAdminOrSuper" class="text-center text-nowrap">
                <button class="btn btn-outline-warning btn-sm me-1" title="แก้ไข" @click="startEdit(item)">
                  <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-outline-danger btn-sm" title="ลบ" @click="deleteSchedule(item.id)">
                  <i class="bi bi-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal แสดงแบบฟอร์มฉบับพิมพ์ A4 เมื่อกดปุ่มเท่านั้น -->
    <div v-if="showPrintModal" class="modal d-block" tabindex="-1" style="background: rgba(0,0,0,0.6);">
      <div class="modal-dialog modal-xl modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header no-print">
            <h5 class="modal-title fw-bold">แบบฟอร์มตารางเรียน / ตารางสอน (ฉบับพิมพ์)</h5>
            <div class="d-flex gap-2">
              <button class="btn btn-dark btn-sm" @click="printPage"><i class="bi bi-printer me-1"></i> สั่งพิมพ์ / Save PDF</button>
              <button type="button" class="btn-close" @click="showPrintModal = false"></button>
            </div>
          </div>
          <div class="modal-body print-area bg-white">
            <div class="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <div class="d-flex align-items-center gap-2">
                <img src="/logo.png" width="54" height="54" alt="โลโก้" />
                <div>
                  <div class="fw-bold">วิทยาลัยเทคนิคสว่างแดนดิน</div>
                  <div class="small text-muted">
                    {{ activeTab === 'teacher' ? 'ตารางสอนครูผู้สอน: ' + (filterValue || 'ทั้งหมด') : 'ตารางเรียนกลุ่มเรียน: ' + (filterValue || 'ทั้งหมด') }}
                  </div>
                </div>
              </div>
              <div class="text-end small">
                <div>ภาคเรียนที่ 2/2569</div>
                <div>รวมทั้งหมด {{ filteredSchedules.length }} คาบเรียน</div>
              </div>
            </div>

            <table class="table table-bordered border-dark table-sm text-center align-middle" style="font-size: 0.85rem;">
              <thead class="table-light border-dark">
                <tr>
                  <th>วัน</th>
                  <th>เวลา</th>
                  <th>รหัสวิชา</th>
                  <th>ชื่อรายวิชา</th>
                  <th>ห้องเรียน</th>
                  <th>{{ activeTab === 'teacher' ? 'กลุ่มเรียน' : 'ครูผู้สอน' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in filteredSchedules" :key="item.id">
                  <td class="fw-bold">{{ dayMap[item.day_of_week] }}</td>
                  <td>{{ item.start_time.slice(0,5) }} - {{ item.end_time.slice(0,5) }}</td>
                  <td class="fw-bold">{{ item.subject_code }}</td>
                  <td class="text-start">{{ item.subject_name }}</td>
                  <td>{{ item.room_code }}</td>
                  <td>{{ activeTab === 'teacher' ? item.student_group : item.teacher_name }}</td>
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
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'
const auth = useAuthStore()

const schedules = ref([])
const subjects = ref([])
const rooms = ref([])
const teachers = ref([])
const alertMsg = ref('')
const alertType = ref('success')
const editingId = ref(null)

const activeTab = ref('all')
const filterValue = ref('')
const showPrintModal = ref(false)

const dayMap = {
  Monday: 'จันทร์', Tuesday: 'อังคาร', Wednesday: 'พุธ',
  Thursday: 'พฤหัสบดี', Friday: 'ศุกร์'
}

const hourOptions = ['08:00:00','09:00:00','10:00:00','11:00:00','12:00:00','13:00:00','14:00:00','15:00:00','16:00:00','17:00:00','18:00:00','19:00:00']
const endHourOptions = ['09:00:00','10:00:00','11:00:00','12:00:00','13:00:00','14:00:00','15:00:00','16:00:00','17:00:00','18:00:00','19:00:00','20:00:00']

const form = ref({
  subject_id: '', teacher_id: '', room_id: '',
  student_group: '', day_of_week: 'Monday',
  start_time: '08:00:00', end_time: '10:00:00'
})

const groupOptions = computed(() => [...new Set(schedules.value.map(s => s.student_group))])
const teacherOptions = computed(() => [...new Set(schedules.value.map(s => s.teacher_name))])

const filteredSchedules = computed(() => {
  if (activeTab.value === 'student' && filterValue.value) {
    return schedules.value.filter(s => s.student_group === filterValue.value)
  }
  if (activeTab.value === 'teacher' && filterValue.value) {
    return schedules.value.filter(s => s.teacher_name === filterValue.value)
  }
  return schedules.value
})

const fetchData = async () => {
  const headers = auth.getAuthHeaders()
  const resSch = await axios.get(API_URL + '/schedules', headers)
  schedules.value = resSch.data

  if (auth.isAdminOrSuper) {
    const [resSub, resRoom, resTeach] = await Promise.all([
      axios.get(API_URL + '/master/subjects', headers),
      axios.get(API_URL + '/master/rooms', headers),
      axios.get(API_URL + '/users/teachers', headers)
    ])
    subjects.value = resSub.data
    rooms.value = resRoom.data
    teachers.value = resTeach.data
  }
}

const saveSchedule = async () => {
  try {
    alertMsg.value = ''
    if (editingId.value) {
      await axios.put(API_URL + '/schedules/' + editingId.value, form.value, auth.getAuthHeaders())
      alertMsg.value = 'แก้ไขตารางเรียน-สอนเรียบร้อยแล้ว'
      editingId.value = null
    } else {
      await axios.post(API_URL + '/schedules', form.value, auth.getAuthHeaders())
      alertMsg.value = 'บันทึกตารางเรียน-สอนเรียบร้อยแล้ว'
    }
    alertType.value = 'success'
    fetchData()
  } catch (err) {
    alertType.value = 'danger'
    alertMsg.value = err.response?.data?.message || 'เกิดข้อผิดพลาดในการบันทึก'
  }
}

const startEdit = (item) => {
  editingId.value = item.id
  form.value = {
    subject_id: item.subject_id,
    teacher_id: item.teacher_id,
    room_id: item.room_id,
    student_group: item.student_group,
    day_of_week: item.day_of_week,
    start_time: item.start_time,
    end_time: item.end_time
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const cancelEdit = () => {
  editingId.value = null
  form.value = {
    subject_id: '', teacher_id: '', room_id: '',
    student_group: '', day_of_week: 'Monday',
    start_time: '08:00:00', end_time: '10:00:00'
  }
}

const deleteSchedule = async (id) => {
  if (!confirm('ยืนยันการลบรายการนี้?')) return
  await axios.delete(API_URL + '/schedules/' + id, auth.getAuthHeaders())
  if (editingId.value === id) cancelEdit()
  fetchData()
}

const printPage = () => {
  window.print()
}

onMounted(fetchData)
</script>

<style scoped>
@media print {
  body * { visibility: hidden; }
  .print-area, .print-area * { visibility: visible; }
  .print-area { position: fixed; left: 0; top: 0; width: 100%; }
  .no-print { display: none !important; }
}
</style>