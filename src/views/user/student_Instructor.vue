<template>
    <div class="instructor-list">
      <el-table :data="instructors" stripe style="width: 100%">
        <el-table-column prop="name" label="姓名" width="180"></el-table-column>
        <el-table-column prop="gender" label="性别" width="180">
          <template slot-scope="{ row }">
            {{ row.gender === '男' ? '♂' : '♀' }}
          </template>
        </el-table-column>
        <el-table-column prop="phoneNumber" label="电话"></el-table-column>
        <el-table-column prop="email" label="邮箱">
          <template slot-scope="{ row }">
            <a :href="`mailto:${row.email}`">{{ row.email }}</a>
          </template>
        </el-table-column>
        <el-table-column prop="teachingStyle" label="教学风格"></el-table-column>
        <el-table-column prop="availableTimes" label="可预约时段"></el-table-column>
        <el-table-column label="教龄" width="100">
          <template slot-scope="{ row }">
            <el-tag type="success">
              {{ moment(row.createdAt).fromNow(true) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300">
          <template slot-scope="{ row }">
            <el-button type="primary" @click="selectInstructor(row)">选择</el-button>
            <el-button type="info" @click="viewReviews(row.instructorId)">查看评价</el-button>
          </template>
        </el-table-column>
      </el-table>
  
      <el-pagination
        background
        layout="prev, pager, next"
        :total="total"
        @current-change="handlePageChange"
      ></el-pagination>
      <!-- 查看评价弹窗 -->
      <el-dialog
          title="教练评价"
          :visible.sync="reviewDialogVisible"
          width="60%">
        <el-table :data="currentReviews" border style="width: 100%">
          <el-table-column prop="username" label="用户名" width="120"></el-table-column>
          <el-table-column prop="rating" label="评分" width="145">
            <template slot-scope="{ row }">
              <el-rate v-model="row.rating" disabled :max="5"></el-rate>
            </template>
          </el-table-column>
          <el-table-column prop="comment" label="评论内容"></el-table-column>
          <el-table-column prop="createdAt" label="评论时间" width="160">
            <template slot-scope="{ row }">
              {{ moment(row.createdAt).format('YYYY-MM-DD HH:mm') }}
            </template>
          </el-table-column>
        </el-table>
        <span slot="footer" class="dialog-footer">
    <el-button @click="reviewDialogVisible = false">关闭</el-button>
  </span>
      </el-dialog>
    </div>
  </template>
  
  <script>
  import moment from 'moment';
import 'moment/dist/locale/zh-cn'; // 添加中文語言包
  export default {
    data() {
      return {
        instructors: [],
        total: 0,
        currentPage: 1,
        pageSize: 10,
        reviewDialogVisible: false,
        currentReviews: []
      };
    },
    created() {
      moment.locale('zh-cn'); 
      this.fetchInstructors();
    },
    methods: {
      moment: moment,
      async viewReviews(instructorId) {
        try {
          const res = await this.$request.get(`/reviews/instructor/${instructorId}`);
          if (res.code === 200 && Array.isArray(res.data)) {
            this.currentReviews = res.data;
            this.reviewDialogVisible = true;
          } else {
            this.$message.error(res.msg || '获取评价失败');
          }
        } catch (error) {
          console.error("获取评价失败:", error);
          this.$message.error('网络错误，无法获取评价');
        }
      },
      async fetchInstructors() {
        try {
          this.$request.get('/instructors/page', {
            params: {
              pageNum: this.currentPage,
              pageSize: this.pageSize,
              licenseType: localStorage.getItem("registrationType")
            }
          }).then(res => {
              console.log(res)
              if (res.code === 200) {
                this.instructors=res.data.records;
              } else {
                this.$message.error('查询学习进度失败')
              }
          })
        } catch (error) {
          console.error('获取教练数据失败:', error);
        }
      },
      handlePageChange(page) {
        this.currentPage = page;
        this.fetchInstructors();
      },
      selectInstructor(instructor) {
        // 这里可以实现选择逻辑，例如跳转到详情页或保存到本地存储
        console.log('选择了教练:', instructor);

        console.log(localStorage.getItem("userId"));
        console.log(instructor.instructorId);
        this.$request.post('/student_instructor_assignments/assign', {
          
            "userId": localStorage.getItem("userId"),
            "instructorId": instructor.instructorId,
          
        }).then(res => {
          console.log(res)
          if (res.code === 200) {
            this.$message.success(res.data)
          } else {
            this.$message.error(res.msg)
          }
        })
      }
    }
  };
  </script>
  
  <style scoped>
  .instructor-list {
    padding: 20px;
  }
  
  .el-table {
    margin-bottom: 20px;
  }
  </style>