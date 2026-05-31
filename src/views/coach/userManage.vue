<template>
  <div class="student-manage">
    <el-card class="search-bar">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-input v-model="searchParams.name" placeholder="学员姓名" clearable />
        </el-col>
        <el-col :span="8">
          <el-button type="primary" @click="searchStudents">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-table :data="students" stripe style="width: 100%">
      <el-table-column prop="name" label="姓名"></el-table-column>
      <el-table-column prop="courseName" label="科目名称" width="120"></el-table-column>
      <el-table-column prop="gender" label="性别" width="80">
        <template slot-scope="{ row }">
          {{ row.gender === '男' ? '♂' : '♀' }}
        </template>
      </el-table-column>
      <el-table-column prop="phoneNumber" label="联系电话"></el-table-column>
      <!-- 新增学时相关列 -->
      <el-table-column label="已打学时" width="120">
        <template slot-scope="{ row }">
          {{ row.completedHours || 0 }}/{{ row.totalHours || 40 }}
        </template>
      </el-table-column>
      <el-table-column label="剩余学时" width="120">
        <template slot-scope="{ row }">
          {{ (row.totalHours || 40) - (row.completedHours || 0) }}
        </template>
      </el-table-column>
      <el-table-column label="当前进度">
        <template slot-scope="{ row }">
          <el-progress 
            :percentage="row.completedHours/(row.totalHours || 40) * 100" 
            :status="getProgressStatus(row.completedHours/(row.totalHours || 40) * 100)"
            :format="formatProgress"
          />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template slot-scope="{ row }">
          <el-button type="primary" size="mini" @click="viewDetail(row)">详情</el-button>
          <el-button type="success" size="mini" @click="openAddHoursDialog(row)">打学时</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
  title="添加学时"
  :visible.sync="addHoursDialogVisible"
  width="30%">
  <el-form 
    ref="hoursForm" 
    :model="hoursForm" 
    label-width="80px">
    <el-form-item label="学时数" prop="hours">
      <el-input-number 
        v-model="hoursForm.hours"
        :min="1"
        :max="(currentStudent?.totalHours || 40) - (currentStudent?.completedHours || 0)"
        controls-position="right"/>
    </el-form-item>
    <!-- <el-form-item label="备注">
      <el-input
        v-model="hoursForm.remark"
        type="textarea"
        placeholder="请输入备注信息"/>
    </el-form-item> -->
  </el-form>
  <span slot="footer">
    <el-button @click="addHoursDialogVisible = false">取 消</el-button>
    <el-button type="primary" @click="submitHoursForm">确 定</el-button>
  </span>
</el-dialog>

    <el-dialog
      title="学员详情"
      :visible.sync="detailDialogVisible"
      width="50%">
  <el-descriptions :column="2" border>
    <el-descriptions-item label="姓名">{{ currentDetail?.name }}</el-descriptions-item>
    <el-descriptions-item label="性别">{{ currentDetail?.gender }}</el-descriptions-item>
    <el-descriptions-item label="出生日期">{{ formatDate(currentDetail?.dateOfBirth) }}</el-descriptions-item>
    <el-descriptions-item label="身份证号">{{ currentDetail?.idCardNumber }}</el-descriptions-item>
    <el-descriptions-item label="联系电话">{{ currentDetail?.phoneNumber }}</el-descriptions-item>
    <el-descriptions-item label="电子邮箱">{{ currentDetail?.email }}</el-descriptions-item>
    <el-descriptions-item label="所属科目">{{ currentDetail?.courseName }}</el-descriptions-item>
    <el-descriptions-item label="累计学时">{{ currentDetail?.completedHours }}/{{ currentDetail?.totalHours }}</el-descriptions-item>
    <el-descriptions-item label="联系地址" :span="2">{{ currentDetail?.address }}</el-descriptions-item>
    <el-descriptions-item label="注册时间">{{ formatDate(currentDetail?.createdAt) }}</el-descriptions-item>
    <el-descriptions-item label="最后更新">{{ formatDate(currentDetail?.updatedAt) }}</el-descriptions-item>
  </el-descriptions>
  <span slot="footer">
    <el-button @click="detailDialogVisible = false">关 闭</el-button>
  </span>
</el-dialog>

    <el-pagination
      background
      layout="total, prev, pager, next"
      :total="total"
      :current-page="currentPage"
      @current-change="handlePageChange"
    ></el-pagination>
  </div>
</template>

<script>

export default {
  data() {
    return {
      students: [],
      total: 0,
      currentPage: 1,
      pageSize: 10,
      searchParams: {
        name: '',
      },
      addHoursDialogVisible:false,
      currentStudent:null,
      hoursForm:{
        hours:'',
        remark:''
      },
      detailDialogVisible: false,
      currentDetail: null,
    };
  },
  created() {
    this.fetchStudents();
  },
  methods: {
    async fetchStudents() {
      try {
        // 实际开发中替换为真实API
        this.$request.post('/student_instructor_assignments/list',null, {
            params:
              {page: this.currentPage,
              size: this.pageSize,
              keyword: this.searchParams.name,
              instructorId: localStorage.getItem('userId'), // 从本地存储中获取当前教练ID
              }
        }).then(res=>{
          console.log(res);
          if(res.code == 200){
            this.students = res.data.records;
            this.total = res.data.total;
            }
          if(res.code !== 200){
            this.$message.error(res.data.message);
            return; 
          }
        }).catch(err=>{
          console.log(err);
          this.$message.error('获取学员数据失败');
      }) ;
      } catch (error) {
        console.error('获取学员数据失败:', error);
      }
    },
    formatProgress(percentage) {
      return `${percentage}%`;
    },
    getProgressStatus(percentage) {
      if (percentage >= 100) return 'success';
      if (percentage >= 60) return 'warning';
      return 'exception';
    },
    resetSearch() {
      this.searchParams = {
        name: '',
        subject: ''
      };
      this.fetchStudents();
    },
    viewDetail(student) {
    this.currentDetail = student
    this.detailDialogVisible = true
  },
  formatDate(dateString) {
    if (!dateString) return '--'
    const date = new Date(dateString)
    return `${date.getFullYear()}-${(date.getMonth()+1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`
  },
    // 新增学时管理方法
    openAddHoursDialog(student) {
      this.currentStudent = student;
      this.hoursForm = { hours: '', remark: '' };
      this.addHoursDialogVisible = true;
    },
    
    async submitHoursForm() {
      try {    
        const hours = Number(this.hoursForm.hours);
        this.currentStudent.learnedHours = 
          (this.currentStudent.learnedHours || 0) + hours;

        this.$request.post('/learning_progress/add-update-hours',null, {
          params:
            {userId: this.currentStudent.userId,
            hours: hours,
            courseName: this.currentStudent.courseName,
          } 
        }).then(res=>{
          console.log(res);
          if(res.code == 200){
            this.$message.success(`成功添加${hours}个学时`);
            this.addHoursDialogVisible = false;
            this.fetchStudents(); // 刷新数据 
          } else {
            this.$message.error("学时已打满"); 
          }
        }).catch(err=>{
          console.log(err);
          this.$message.error('添加学时失败'); 
        })
      } catch (error) {
        console.error('添加学时失败:', error);
        this.$message.error('添加学时失败');
      }
    },
    handlePageChange(page) {
      this.currentPage = page;
      this.fetchStudents();
    },
    searchStudents() {
      this.currentPage = 1;
      this.fetchStudents();
    }
  }
};
</script>

<style scoped>
.student-manage {
  padding: 20px;
}

.search-bar {
  margin-bottom: 20px;
}

.el-pagination {
  margin-top: 20px;
  text-align: right;
}
</style>