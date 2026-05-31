<template>
  <div class="study-container">
    <el-row :gutter="20" class="header-row">
      <el-col :span="24">
        <h2 class="page-title">学习中心</h2>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="subject-cards">
      <!-- 科目一 -->
      <el-col :xs="24" :sm="12" :md="12" :lg="6" :xl="6">
        <el-card class="subject-card subject-1" :class="{ 'locked': !canStudySubject1 }" shadow="hover">
          <div class="subject-icon">
            <i class="el-icon-reading"></i>
          </div>
          <h3>科目一</h3>
          <p class="subject-desc">交通法规与道路安全</p>
          <el-progress :percentage="subject1Progress" :format="format"></el-progress>
          <div class="subject-actions">
            <el-button type="primary" @click="startLearning(1)" :disabled="!canStudySubject1">
              {{ getButtonText(1) }}
            </el-button>
            <el-button type="text" @click="viewDetails(1)">查看详情</el-button>
          </div>
          <div v-if="!canStudySubject1" class="unlock-tip">{{ getSubjectStatus[1] }}</div>
        </el-card>
      </el-col>


      <!-- 科目二 -->
      <el-col :xs="24" :sm="12" :md="12" :lg="6" :xl="6">
        <el-card class="subject-card subject-2" :class="{ 'locked': !canStudySubject2 }" shadow="hover">
          <div class="subject-icon">
            <i class="el-icon-position"></i>
          </div>
          <h3>科目二</h3>
          <p class="subject-desc">场地驾驶技能</p>
          <el-progress :percentage="subject2Progress" :format="format"></el-progress>
          <div class="subject-actions">
            <el-button type="primary" @click="startLearning(2)" :disabled="!canStudySubject2">
              {{ getButtonText(2) }}
            </el-button>
            <el-button type="text" @click="viewDetails(2)">查看详情</el-button>
          </div>
          <div v-if="!canStudySubject2" class="unlock-tip">{{ getSubjectStatus[2] }}</div>
        </el-card>
      </el-col>

      <!-- 科目三 -->
      <el-col :xs="24" :sm="12" :md="12" :lg="6" :xl="6">
        <el-card class="subject-card subject-3" :class="{ 'locked': !canStudySubject3 }" shadow="hover">
          <div class="subject-icon">
            <i class="el-icon-guide"></i>
          </div>
          <h3>科目三</h3>
          <p class="subject-desc">道路驾驶技能</p>
          <el-progress :percentage="subject3Progress" :format="format"></el-progress>
          <div class="subject-actions">
            <el-button type="primary" @click="startLearning(3)" :disabled="!canStudySubject3">
              {{ getButtonText(3) }}
            </el-button>
            <el-button type="text" @click="viewDetails(3)">查看详情</el-button>
          </div>
          <div v-if="!canStudySubject3" class="unlock-tip">{{ getSubjectStatus[3] }}</div>
        </el-card>
      </el-col>

      <!-- 科目四 -->
      <el-col :xs="24" :sm="12" :md="12" :lg="6" :xl="6">
        <el-card class="subject-card subject-4" :class="{ 'locked': !canStudySubject4 }" shadow="hover">
          <div class="subject-icon">
            <i class="el-icon-notebook-2"></i>
          </div>
          <h3>科目四</h3>
          <p class="subject-desc">安全文明驾驶</p>
          <el-progress :percentage="subject4Progress" :format="format"></el-progress>
          <div class="subject-actions">
            <el-button type="primary" @click="startLearning(4)" :disabled="!canStudySubject4">
              {{ getButtonText(4) }}
            </el-button>
            <el-button type="text" @click="viewDetails(4)">查看详情</el-button>
          </div>
          <div v-if="!canStudySubject4" class="unlock-tip">{{ getSubjectStatus[4] }}</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 学习进度详情对话框 -->
    <el-dialog
      :title="'科目' + currentSubject + '学习详情'"
      :visible.sync="dialogVisible"
      width="50%">
      <div class="study-details">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="总学时">{{ studyDetails.totalHours }}</el-descriptions-item>
          <el-descriptions-item label="已完成学时">{{ studyDetails.completedHours }}</el-descriptions-item>
          <el-descriptions-item label="学习进度">{{ studyDetails.progress }}%</el-descriptions-item>
          <el-descriptions-item label="考试状态">{{ studyDetails.examStatus }}</el-descriptions-item>
          <el-descriptions-item label="最近学习">{{ studyDetails.lastStudyTime }}</el-descriptions-item>
          <el-descriptions-item label="下次预约">{{ studyDetails.nextAppointment || '暂无' }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
    <!-- 弹窗：刷题 or 考试 -->
    <el-dialog
        title="请选择学习方式"
        :visible.sync="studyModeDialogVisible"
        width="30%">
      <div style="text-align: center;">
        <el-button type="primary" @click="goToQuestionPage">刷题</el-button>
        <el-button
            type="success"
            @click="goToExamPage"
            :disabled="!allowExam">
          {{ getExamButtonText(currentSelectedSubject) }}
        </el-button>
      </div>
    </el-dialog>
    <!-- 实操考试预约结果弹窗 -->
    <el-dialog
        title="预约成功"
        :visible.sync="practicalExamDialogVisible"
        width="30%">
      <div style="text-align: center;">
        <p>您的科目{{ currentSelectedSubject }}实操考试已预约：</p>
        <h3 style="color: #409EFF;">{{ practicalExamResult.appointmentTime }}</h3>
        <p>成绩：{{ practicalExamResult.score }} 分</p>
        <el-button type="primary" @click="handlePracticalExamConfirm">确认</el-button>
      </div>
    </el-dialog>
    <!-- 教练评价弹窗 -->
    <el-dialog
        title="请对您的教练进行评价"
        :visible.sync="instructorRatingDialogVisible"
        width="40%">
      <div class="rating-form">
        <el-form ref="ratingForm" :model="ratingForm" label-position="left" label-width="80px">
          <el-form-item label="评分">
            <el-rate v-model="ratingForm.rating" :max="5" :colors="['#99A9BF', '#F7BA2A', '#FF9900']"></el-rate>
          </el-form-item>
          <el-form-item label="评论">
            <el-input type="textarea" v-model="ratingForm.comment" :rows="4" placeholder="请输入您的评价..."></el-input>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
    <el-button @click="instructorRatingDialogVisible = false">取消</el-button>
    <el-button type="primary" @click="submitInstructorRating">提交评价</el-button>
  </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'StudyPage',
  data() {
    return {
      subject:null,
      registrationStatus: null,
      studyModeDialogVisible: false,
      practicalExamDialogVisible: false,
      currentSelectedSubject: 1,
      subject1Progress: 0,
      subject2Progress: 0,
      subject3Progress: 0,
      subject4Progress: 0,
      dialogVisible: false,
      currentSubject: 1,
      allowExam: false,
      remainingExamAttempts: 0,
      subject1ExamStatus: '未考试',
      subject2ExamStatus: '未考试',
      subject3ExamStatus: '未考试',
      studyDetails: {
        totalHours: 0,
        completedHours: 0,
        progress: 0,
        examStatus: '',
        lastStudyTime: '',
        nextAppointment: '',
      },
      practicalExamResult: {
        score: 0,
        appointmentTime: '--'
      },
      instructorRatingDialogVisible: false,
      ratingForm: {
        instructorId: '',
        userId: localStorage.getItem('userId') || '',
        rating: 5,
        comment: ''
      }
    }
  },
  computed: {
    canStudySubject1() {
      return true;
    },
    canStudySubject2() {
      return this.subject1Progress === 100 && this.registrationStatus === 2;
    },
    canStudySubject3() {
      return (
          this.subject2Progress === 100 &&
          this.registrationStatus === 2 &&
          this.subject2ExamStatus === '已通过'
      );
    },
    canStudySubject4() {
      return (
          this.subject3Progress === 100 &&
          this.registrationStatus === 2 &&
          this.subject3ExamStatus === '已通过'
      );
    },
    getSubjectStatus() {
      return {
        1: this.canStudySubject1 ? '可以学习' : '等待解锁',
        2: this.canStudySubject2 ? '可以学习' : '需完成科目一',
        3: this.canStudySubject3 ? '可以学习' : '需完成科目二并考试通过',
        4: this.canStudySubject4 ? '可以学习' : '需完成科目三并考试通过'
      };
    }
  },
  methods: {
    async fetchInstructorInfoAndShowRatingDialog() {
      const registrationId = localStorage.getItem('registrationId');
      if (!registrationId) {
        this.$message.error('未找到报名信息');
        return;
      }

      try {
        const res = await this.$request.get('/student_instructor_assignments/user_instructor', {
          params: { registrationId }
        });

        if (res.code === 200 && res.data?.instructorId) {
          this.ratingForm.instructorId = res.data.instructorId;
          this.instructorRatingDialogVisible = true;
        } else if (res.code === 400) {
          this.$message.warning('您尚未选择教练，无法进行评价');
        } else {
          this.$message.error(res.msg || '获取教练信息失败');
        }
      } catch (error) {
        console.error("获取教练信息失败:", error);
        this.$message.error('网络错误，无法获取教练信息');
      }
    },
    async submitInstructorRating() {
      const { instructorId, userId, rating, comment } = this.ratingForm;

      if (!instructorId) {
        this.$message.error('未找到教练信息');
        return;
      }

      if (rating < 1 || rating > 5) {
        this.$message.warning('评分必须为 1~5 分之间');
        return;
      }

      const url = `/reviews/review?instructorId=${encodeURIComponent(instructorId)}&userId=${encodeURIComponent(userId)}&rating=${encodeURIComponent(rating)}&comment=${encodeURIComponent(comment)}`;

      try {
        const res = await this.$request.post(url, null);

        if (res.code === 200) {
          this.$message.success('评价提交成功');
          this.instructorRatingDialogVisible = false;
          this.$refs.ratingForm.resetFields(); // 清空表单
        } else {
          this.$message.error(res.msg || '评价提交失败');
        }
      } catch (error) {
        console.error('提交评价失败:', error);
        this.$message.error('网络错误，无法提交评价');
      }
    },
    handlePracticalExamConfirm() {
      this.practicalExamDialogVisible = false;
      if (this.practicalExamResult.score === 90 && this.subject === 3){
        this.fetchInstructorInfoAndShowRatingDialog();
      }
    },
    async loadSubject1And4ExamStatus() {
      const subjects = [1, 4];
      for (const subject of subjects) {
        const result = await this.fetchExamDetail(subject);
        if (result?.examStatus === '已通过') {
          this[`subject${subject}Progress`] = 100;
        }
      }
    },
    async loadExamStatuses() {
      const subjects = [1, 2, 3];
      for (const subject of subjects) {
        const result = await this.fetchExamDetail(subject);
        const status = result?.examStatus || '未考试';
        if (subject === 1) this.subject1ExamStatus = status;
        if (subject === 2) this.subject2ExamStatus = status;
        if (subject === 3) this.subject3ExamStatus = status;
      }
    },
    formatDate(timestamp) {
      const date = new Date(timestamp);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    async simulatePracticalExam(subject) {
      this.subject = subject
      const score = Math.random() < 0.5 ? 80 : 90;

      const today = new Date();
      const futureDay = new Date(today);
      futureDay.setDate(today.getDate() + Math.floor(Math.random() * 7) + 1);

      const hours = [8, 9, 10, 14, 15];
      const randomHour = hours[Math.floor(Math.random() * hours.length)];
      const appointmentTime = `${futureDay.getFullYear()}-${String(futureDay.getMonth() + 1).padStart(2, '0')}-${String(futureDay.getDate()).padStart(2, '0')} ${randomHour}:00`;

      this.practicalExamResult = {
        score,
        appointmentTime
      };
      this.practicalExamDialogVisible = true;

      const registrationId = localStorage.getItem("registrationId");
      const subjectName = subject === 2 ? '科目二' : '科目三';
      const status = score === 90 ? '已通过' : '未通过';
      const courseName = '科目三';
      const addHours = 0;
      const url = `/learning_progress/save-or-update?registrationId=${encodeURIComponent(registrationId)}&courseName=${encodeURIComponent(courseName)}&addHours=${addHours}`;

      try {
        const res = await this.$request.post('/exam_scores/add', {
          registrationId,
          subject: subjectName,
          score,
          examDate: this.formatDate(appointmentTime),
          status
        });

        if (res.code === 200) {
          this.$message.success(`科目${subject}考试成绩已保存`);
          if(subject === 2){
            this.$request.post(url, null)
                .then(res => {
                  if (res.code === 200 && res.success) {
                    console.log("进度保存成功");
                  } else {
                    this.$message.error("进度保存失败：" + (res.msg || ""));
                  }
                })
                .catch(err => {
                  console.error("保存进度出错", err);
                  this.$message.error("网络错误，进度未保存");
                });
          }
        } else {
          this.$message.error(`保存科目${subject}考试成绩失败`);
        }
      } catch (error) {
        console.error(`保存科目${subject}考试成绩失败:`, error);
        this.$message.error('网络错误，无法保存考试成绩');
      }
    },
    async fetchExamDetail(subject) {
      const registrationId = localStorage.getItem('registrationId');
      if (!registrationId) return null;

      const subjectNames = ['科目一', '科目二', '科目三', '科目四'];
      const subjectName = subjectNames[subject - 1];
      if (!subjectName) return null;

      try {
        const res = await this.$request.get(`/exam_scores/search`, {
          params: {
            registrationId,
            subject: subjectName
          }
        });

        if (res.code === 200 && res.data.length > 0) {
          const exams = res.data.filter(e => e.subject === subjectName);
          const latestExam = exams[exams.length - 1];
          return {
            examStatus: latestExam.status,
            lastExamDate: latestExam.examDate
          };
        } else {
          return {
            examStatus: '未考试',
            lastExamDate: '--'
          };
        }
      } catch (error) {
        console.error(`获取 ${subjectName} 考试详情失败:`, error);
        return {
          examStatus: '未考试',
          lastExamDate: '--'
        };
      }
    },
    async fetchLearningProgress() {
      const registrationId = localStorage.getItem('registrationId');
      try {
        const res = await this.$request.get(`/learning_progress/full`, {
          params: {
            registrationId
          }
        });

        if (res.code === 200 && res.data) {
          let subject2Progress = 0;
          let subject3Progress = 0;

          res.data.forEach(item => {
            if (item.courseName === "科目二") {
              subject2Progress = item.totalHours > 0
                  ? Math.floor((item.completedHours / item.totalHours) * 100)
                  : 0;
            } else if (item.courseName === "科目三") {
              subject3Progress = item.totalHours > 0
                  ? Math.floor((item.completedHours / item.totalHours) * 100)
                  : 0;
            }
          });

          this.subject2Progress = subject2Progress;
          this.subject3Progress = subject3Progress;
        } else {
          this.$message.error("获取学习进度失败");
        }
      } catch (error) {
        console.error("获取学习进度失败:", error);
      }
    },
    async fetchUsers() {
      try {
        const res = await this.$request.get(`/registrations/getregistrationsUserid/${localStorage.getItem('userId')}`);
        if (res.code === 200) {
          this.registrationStatus = res.data.status;
        } else {
          this.registrationStatus = null;
        }
      } catch (error) {
        console.error("报名单数据请求失败:", error);
        this.registrationStatus = null;
      }
    },
    getExamButtonText(subject) {
      const progress = this[`subject${subject}Progress`];
      if (progress === 100) {
        return '已通过考试';
      }
      return `考试（剩余 ${this.remainingExamAttempts} 次）`;
    },
    format(percentage) {
      return percentage === 100 ? '完成' : `${percentage}%`
    },
    async startLearning(subject) {
      this.currentSelectedSubject = subject;
      if (!this[`canStudySubject${subject}`]) {
        const prevSubject = subject - 1;
        this.$message.warning(`请先完成科目${prevSubject}的学习`);
        return;
      }
      const progress = this[`subject${subject}Progress`];

      if ((subject === 2 || subject === 3) && progress < 100) {
        this.$message.warning(`请先完成科目${subject}的学时`);
        return;
      }

      if ((subject === 2 || subject === 3) && progress === 100) {
        const result = await this.fetchExamDetail(subject);
        if (result.examStatus === '已通过') {
          this.$message.warning('考试已通过，无需再次预约');
          return;
        }

        this.$confirm('您已满足预约条件，是否立即预约实操考试？', '预约确认', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'success'
        }).then(() => {
          this.$message.success('预约成功！');
          this.currentSelectedSubject = subject;
          this.simulatePracticalExam(subject);
        }).catch(() => {
          this.$message.info('已取消预约');
        });
        return;
      }

      if (subject === 1 || subject === 4) {
        this.fetchExamScores(subject).then(() => {
          this.studyModeDialogVisible = true;
        }).catch(() => {
          this.studyModeDialogVisible = true;
        });
      } else {
        this.studyModeDialogVisible = true;
      }
    },
    async viewDetails(subject) {
      this.currentSubject = subject;
      await this.loadStudyDetails(subject);
      this.dialogVisible = true;
    },
    async loadStudyDetails(subject) {
      const registrationId = localStorage.getItem('registrationId');
      if (!registrationId) return;

      let progressData = null;
      try {
        const res = await this.$request.get(`/learning_progress/full`, {
          params: { registrationId }
        });

        if (res.code === 200 && res.data) {
          const subjectNames = ['科目一', '科目二', '科目三', '科目四'];
          const courseName = subjectNames[subject - 1];
          progressData = res.data.find(item => item.courseName === courseName);
        }
      } catch (error) {
        console.error("获取学习进度失败:", error);
      }
      let examData = {};
      examData = await this.fetchExamDetail(subject);

      if (subject === 1 || subject === 4) {
        const totalHours = progressData?.totalHours ?? '--';
        const completedHours = progressData?.completedHours ?? '--';
        const progress = examData.examStatus === '已通过' ? 100 : 0;

        this.studyDetails = {
          totalHours,
          completedHours,
          progress,
          examStatus: examData.examStatus || '未考试',
          lastStudyTime: progressData?.lastUpdated
              ? new Date(progressData.lastUpdated).toLocaleString()
              : '--',
          nextAppointment: '--'
        };

      } else if (subject === 2 || subject === 3) {
        const totalHours = progressData?.totalHours ?? 0;
        const completedHours = progressData?.completedHours ?? 0;
        const progress = totalHours > 0
            ? Math.floor((completedHours / totalHours) * 100)
            : 0;

        this.studyDetails = {
          totalHours,
          completedHours,
          progress,
          examStatus: examData.examStatus || '未考试',
          lastStudyTime: progressData?.lastUpdated
              ? new Date(progressData.lastUpdated).toLocaleString()
              : '--',
          nextAppointment: '--'
        };
      }
    },
    getButtonText(subject) {
      if (!this[`canStudySubject${subject}`]) {
        return '未解锁';
      }
      const progress = this[`subject${subject}Progress`];

      if ((subject === 1 || subject === 4) && progress === 100) {
        return '复习';
      }

      if (subject === 2 || subject === 3) {
        return '预约实操考试';
      }

      return '开始学习';
    },
    goToQuestionPage() {
      this.studyModeDialogVisible = false;
      this.$router.push(`/userDemo/questionPage?subject=${this.currentSelectedSubject}`);
    },
    goToExamPage() {
      this.studyModeDialogVisible = false;
      this.$router.push(`/userDemo/examPage?subject=${this.currentSelectedSubject}`);
    },
    fetchExamScores(subjectId) {
      const registrationId = localStorage.getItem('registrationId');
      if (!registrationId) {
        this.$message.info('请先完成报名');
        this.allowExam = false;
        this.remainingExamAttempts = 0;
        return Promise.resolve();
      }

      if (this.registrationStatus !== 2) {
        this.$message.info('报名审核未通过，暂不可考试');
        this.allowExam = false;
        this.remainingExamAttempts = 0;
        return Promise.resolve();
      }
      const subject = subjectId === 1 ? '科目一' : '科目四';
      return this.$request.get(`/exam_scores/search`, {
        params: {
          registrationId,
          subject
        }
      }).then(res => {
        if (res.code === 200 && res.data && res.data.length > 0) {
          const exams = res.data;
          const latestExam = exams[exams.length - 1];
          const totalAttempts = exams.length;
          const remainingAttempts = Math.max(0, 5 - totalAttempts);

          if (latestExam.status === '已通过') {
            this.allowExam = false;
            if (subjectId === 1) {
              this.subject1Progress = 100;
            } else if (subjectId === 4) {
              this.subject4Progress = 100;
            }
          } else {
            this.allowExam = remainingAttempts > 0;
          }

          this.remainingExamAttempts = remainingAttempts;

        } else {
          this.allowExam = true;
          this.remainingExamAttempts = 5;
        }
      }).catch(error => {
        console.error('获取考试成绩失败:', error);
        this.$message.error('获取考试成绩失败');
        this.allowExam = false;
        return Promise.reject(error);
      });

    }
  },
  mounted() {
    this.fetchUsers().then(async () => {
      await this.fetchLearningProgress();
      await this.loadExamStatuses();
      await this.loadSubject1And4ExamStatus();
    });
  }
}
</script>

<style scoped>
.study-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.header-row {
  margin-bottom: 30px;
}

.page-title {
  color: #2c3e50;
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  padding-bottom: 15px;
  border-bottom: 2px solid #409EFF;
  display: inline-block;
}

.subject-cards {
  margin-bottom: 20px;
}

.subject-card {
  height: 100%;
  text-align: center;
  padding: 20px;
  transition: all 0.3s;
  position: relative;
  overflow: hidden;
}

.subject-card:hover {
  transform: translateY(-5px);
}

.subject-card.locked::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.1);
  z-index: 1;
}

.subject-card.locked::after {
  content: '🔒';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 40px;
  z-index: 2;
  opacity: 0.5;
}

.subject-card.locked .subject-icon,
.subject-card.locked h3,
.subject-card.locked p,
.subject-card.locked .el-progress,
.subject-card.locked .subject-actions {
  opacity: 0.5;
}

/* 添加解锁提示 */
.unlock-tip {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  color: #909399;
  white-space: nowrap;
  z-index: 3;
}

.subject-icon {
  font-size: 40px;
  margin-bottom: 15px;
  color: #409EFF;
}

.subject-card h3 {
  margin: 10px 0;
  color: #2c3e50;
  font-size: 20px;
}

.subject-desc {
  color: #606266;
  margin-bottom: 20px;
  font-size: 14px;
}

.subject-actions {
  margin-top: 20px;
}

.subject-1 .subject-icon { color: #409EFF; }
.subject-2 .subject-icon { color: #67C23A; }
.subject-3 .subject-icon { color: #E6A23C; }
.subject-4 .subject-icon { color: #F56C6C; }

.el-progress {
  margin-top: 15px;
}

.study-details {
  padding: 20px 0;
}

.study-timeline {
  margin-top: 30px;
}

.study-timeline h4 {
  margin-bottom: 20px;
  color: #2c3e50;
}

/* 响应式布局 */
@media screen and (max-width: 768px) {
  .subject-card {
    margin-bottom: 20px;
  }
}

.el-button--text {
  padding: 0;
  margin-top: 10px;
}

.el-timeline {
  margin-top: 20px;
}

.el-descriptions {
  margin-bottom: 20px;
}
</style>