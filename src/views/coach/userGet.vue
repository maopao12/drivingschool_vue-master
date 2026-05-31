<template>
  <div class="request-container">
    <!-- 搜索过滤 -->
    <div class="filter-bar">
      <el-input
        v-model="searchText"
        placeholder="搜索学员姓名"
        style="width: 200px; margin-right: 15px"
        clearable
      />
      <el-select
        v-model="selectedStatus"
        placeholder="全部状态"
        clearable
        style="width: 120px; margin-right: 15px"
      >
        <el-option label="待处理" value="1" />
        <el-option label="已通过" value="2" />
        <el-option label="已拒绝" value="0" />
      </el-select>
      <el-button type="primary" @click="getRequests">搜索</el-button>
    </div>

    <!-- 请求表格 -->
    <el-table
      :data="requests"
      stripe
      style="width: 100%; margin-top: 20px"
    >
      <el-table-column prop="studentName" label="学员姓名" width="150" />
      <el-table-column prop="assignedAt" label="申请时间" width="180">
        <template #default="{row}">
          {{ formatDate(row.assignedAt) }}
        </template>
      </el-table-column>
      <el-table-column prop="phoneNumber" label="电话号码" width="150" />
      <el-table-column prop="registrationType" label="报名类型" width="150" />
      <el-table-column prop="preferredTime" label="偏好时间" width="150" />
      <el-table-column prop="status" label="状态" width="120">
        <template #default="{row}">
          <el-tag :type="statusTagType(row.status)">
            {{ statusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="notes" label="申请留言" />
      <el-table-column label="操作" width="180">
        <template #default="{row}">
          <el-button
            v-if="row.status === 1 "
            type="success"
            size="small"
            @click="handleApprove(row)"
          >
            通过
          </el-button>
          <el-button
            v-if="row.status === 1 "
            type="danger"
            size="small"
            @click="handleReject(row)"
          >
            拒绝
          </el-button>
          <span v-else>已处理</span>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      class="pagination"
      :current-page="currentPage"
      :page-sizes="[10, 20, 50]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script>
import moment from 'moment'

export default {
  data() {
    return {
      searchText: '',
      selectedStatus: '',
      requests: [],
      currentPage: 1,
      pageSize: 10,
      total: 0
    }
  },
  created() {
    this.getRequests()
  },
  methods: {
    formatDate(date) {
      return date ? moment(date).format('YYYY-MM-DD HH:mm') : '--'
    },
    statusTagType(status) {
      const map = {
        1: 'warning',
        2: 'success',
        0: 'danger'
      }
      return map[status] || 'info'
    },
    statusText(status) {
      const map = {
        1: '待处理',
        2: '已通过',
        0: '已拒绝'
      }
      return map[status] || '未知状态'
    },
    handleSizeChange(size) {
      this.pageSize = size
      this.getRequests()
    },
    handleCurrentChange(page) {
      this.currentPage = page
      this.getRequests()
    },
    async getRequests() {
      try {
        const res = await this.$request.get('/student_instructor_assignments/instructor_student', {
          params: {
            page: this.currentPage,
            size: this.pageSize,
            name: this.searchText,
            status: this.selectedStatus,
            instructorId: localStorage.getItem('userId')
          }
        })
        if (res.code === 200) {
          this.requests = res.data.records
          this.total = res.data.total
        }
      } catch (error) {
        this.$message.error('获取请求列表失败')
      }
    },
    async handleApprove(row) {
      try {
        const res = await this.$request.post('/student_instructor_assignments/updateStatus',{
          assignmentId: row.assignmentId,
          status: '2'
        })
        if (res.code === 200) {
          this.$message.success('已通过申请')
          this.getRequests()
        }
      } catch (error) {
        this.$message.error('操作失败')
      }
    },
    async handleReject(row) {
      try {
        const res = await this.$request.post('/student_instructor_assignments/updateStatus',{
          assignmentId: row.assignmentId,
          status: '0'
        })
        if (res.code === 200) {
          this.$message.warning('已拒绝申请')
          this.getRequests()
        }
      } catch (error) {
        this.$message.error('操作失败')
      }
    }
  }
}
</script>

<style scoped>
.request-container {
  padding: 20px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
}

.filter-bar {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>
