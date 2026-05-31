<template>
  <div class="learning-progress">
    <div class="filter-bar">
      <el-input
        v-model="searchText"
        placeholder="输入学员姓名搜索"
        style="width: 200px; margin-right: 16px"
        clearable
      />
      <el-select
        v-model="selectedCourse"
        placeholder="选择课程"
        style="width: 150px; margin-right: 16px"
        clearable
      >
        <el-option label="全部" value=""/>
        <el-option label="科目一" value="科目一"/>
        <el-option label="科目二" value="科目二"/>
        <el-option label="科目三" value="科目三"/>
        <el-option label="科目四" value="科目四"/>
      </el-select>
      <el-select
        v-model="selectedStatus"
        placeholder="学习状态"
        style="width: 120px; margin-right: 16px"
        clearable
      >
        <el-option label="全部" value=""/>
        <el-option label="学习中" value="0"/>
        <el-option label="已完成" value="1"/>
      </el-select>
      <!-- <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="yyyy-MM-dd"
      /> -->
      <el-button type="primary" icon="el-icon-search" style="margin-left: 100px;" @click="getdata">搜索</el-button>
    </div>

    <el-table
      :data="progressData"
      border
      style="width: 100%; margin-top: 20px"
    >
      <el-table-column prop="userName" label="学员名字"/>
      <el-table-column prop="courseName" label="课程名称"/>
      <el-table-column label="学习进度">
        <template slot-scope="scope">
          <el-progress
            :percentage="getProgressPercentage(scope.row)"
            :status="scope.row.completedHours === scope.row.totalHours ? 'success' : 'warning'"
          />
          <div class="progress-text">
            {{ scope.row.completedHours }}/{{ scope.row.totalHours }} 学时
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="lastUpdated" label="最后更新">
        <template slot-scope="scope">
          {{ formatDate(scope.row.lastUpdated) }}
        </template>
      </el-table-column>
      <el-table-column label="状态">
        <template slot-scope="scope">
          <el-tag :type="scope.row.completedHours === scope.row.totalHours ? 'success' : 'warning'">
            {{ scope.row.completedHours === scope.row.totalHours ? '已完成' : '学习中' }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>

    <div class="block">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[5, 10]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total">
      </el-pagination>
    </div>
  </div>
</template>

<script>
import moment from 'moment'

export default {
  name: 'LearningProgress',
  data() {
    return {
      searchText: '',
      selectedCourse: '',
      selectedStatus: '',
      dateRange: [],
      progressData: [],
      currentPage: 1,
      pageSize: 10,
      total: 0
    }
  },
  created() {
    this.getdata()
  },
  methods: {
    formatDate(date) {
      return date ? moment(date).format('YYYY-MM-DD') : '-'
    },
    getProgressPercentage(row) {
      if (!row.totalHours) return 0
      return Math.round((row.completedHours / row.totalHours) * 100)
    },
    handleSizeChange(size) {
      this.pageSize = size
      this.getdata()
    },
    handleCurrentChange(page) {
      this.currentPage = page
      this.getdata()
    },
    getdata() {
      console.log(123)
      this.$request.get('/learning_progress/admin', {
        params: {
          name: this.searchText,
          page: this.currentPage,
          size: this.pageSize,
          courseName: this.selectedCourse,
          status: this.selectedStatus
        }
      }).then(res => {
        console.log(res)
        if (res.code === 200) {
          this.progressData = res.data.records
          this.total = res.data.total
        } else {
          this.$message.error('查询学习进度失败')
        }
      }).catch(err => {
        console.error('查询学习进度失败:', err)
        this.$message.error('查询学习进度失败')
      })
    }
  }
}
</script>

<style scoped>
.learning-progress {
  padding: 20px;
}
.filter-bar {
  margin-bottom: 20px;
}
.progress-text {
  margin-top: 8px;
  font-size: 12px;
  color: #666;
}
</style>