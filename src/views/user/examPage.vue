<template>
  <div class="study-container">
    <el-row :gutter="20" class="header-row">
      <el-col :span="18">
        <h2 class="page-title">{{examName}}</h2>
      </el-col>
      <el-col :span="6">
        <p style="font-size: 18px; color: #e60012;">
          倒计时：{{ formatCountdown(timeRemaining) }}
        </p>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="subject-cards">
      <div class="exam">
        <!-- 答题卡片 -->
        <el-card class="card">
          <div class="header">
            <h2>答题页面</h2>
            <el-button type="primary" @click="submitQuiz" style="padding: 10px 20px; font-size: 18px;">
              提交
            </el-button>
          </div>
          <div v-if="currentQuestion">
            <p class="question-content">{{ currentQuestionIndex + 1 }}. {{ currentQuestion.content }}</p>
            <el-radio-group v-model="selectedOptionLabels[currentQuestionIndex]" @change="handleAnswerChange"
                            class="options-container">
              <div class="option-item">
                <el-radio :label="'A'">{{ currentQuestion.optionA }}</el-radio>
              </div>
              <div class="option-item">
                <el-radio :label="'B'">{{ currentQuestion.optionB }}</el-radio>
              </div>
              <div class="option-item">
                <el-radio :label="'C'">{{ currentQuestion.optionC }}</el-radio>
              </div>
              <div class="option-item">
                <el-radio :label="'D'">{{ currentQuestion.optionD }}</el-radio>
              </div>
            </el-radio-group>
          </div>
          <!-- 切换上下一题 -->
          <div class="navigation-buttons" style="display: flex; justify-content: center; margin-top: 20px;">
            <el-button @click="prevQuestion" :disabled="currentQuestionIndex === 0">上一题</el-button>
            <el-button @click="nextQuestion" :disabled="currentQuestionIndex === questionIds.length - 1"
                       style="margin-left: 10px;">下一题
            </el-button>
          </div>
          <el-progress :percentage="progress"/>
        </el-card>

        <!-- 题目导航小卡片 -->
        <el-card style="margin-top: 0; padding: 0; width: 15%;">
          <h3>题目导航</h3>
          <el-row :gutter="5">
            <el-col
                v-for="(questionId, index) in questionIds"
                :key="index"
                :span="8"
                style="display: flex; justify-content: center;"
            >
              <el-button
                  :type="selectedOptionLabels[index] ? 'primary' : 'info'"
                  @click="goToQuestion(index)"
                  size="small"
                  style="width: 40px; height: 40px; padding: 0; margin: 5px;"
              >
                {{ index + 1 }}
              </el-button>
            </el-col>
          </el-row>
        </el-card>
      </div>

      <!-- 考试结果 -->
      <el-dialog title="考试结果" :visible.sync="showResultDialog" width="25%">
        <div>
          <p>考试名称: {{ examName }}</p>
          <p>总成绩: {{ score }}</p>
          <p>考试状态: {{ statusText }}</p> <!-- 新增这一行 -->
          <p>开始时间: {{ formatDate2(startTime) }}</p>
          <p>结束时间: {{ formatDate2(endTime) }}</p>
          <p>总时间: {{ formatTime(Math.floor((endTime - startTime) / 1000)) }}</p>
        </div>
        <span slot="footer" class="dialog-footer">
    <el-button type="primary" @click="goToNextPage">确定</el-button>
  </span>
      </el-dialog>

      <!-- 离开确认对话框 -->
      <el-dialog title="离开确认" :visible.sync="leaveConfirmDialog" width="20%">
        <div>
          <p>您还有未完成的答题，请继续作答！</p>
        </div>
        <span slot="footer" class="dialog-footer">
          <el-button @click="cancelLeave">返回考试</el-button>
          <el-button @click="confirmLeaveAndSubmit">确认离开并提交</el-button>
        </span>
      </el-dialog>

      <!-- 提交确认对话框 -->
      <el-dialog title="提交确认" :visible.sync="showConfirmDialog" width="25%">
        <div>
          <p>您确定要提交本次考试吗？</p>
          <p>一旦提交将无法更改答案。</p>
        </div>
        <span slot="footer" class="dialog-footer">
    <el-button @click="showConfirmDialog = false">取消</el-button>
    <el-button type="primary" @click="confirmSubmit">确认提交</el-button>
  </span>
      </el-dialog>
    </el-row>
  </div>
</template>

<script>
export default {
  name: "examView",
  data() {
    return {
      questionIds: [],
      currentQuestionIndex: 0,
      currentQuestion: null,
      selectedOptionLabels: [],
      selectedAnswers: [],
      correctAnswers: [],
      score: 0,
      questionScore: 0,
      startTime: null,
      endTime: null,
      subject:'',
      examName: '',
      showResultDialog: false,
      showConfirmDialog: false,
      leaveConfirmDialog: false,
      redirectTo: '/userDemo/studyPage',
      countdown: 0,
      timer: null,
      timeRemaining: 0,
      leaveTo: null,
      leaveNext: null,
      isAutoSubmitted: false,
    };
  },
  computed: {
    progress() {
      const totalQuestions = this.questionIds.length;
      return totalQuestions > 0 ? Math.floor(((this.currentQuestionIndex + 1) / totalQuestions) * 100) : 0;
    },
    statusText() {
      if (!this.subject) return '';
      if ((this.subject === '科目一' && this.score >= 90) ||
          (this.subject === '科目四' && this.score >= 80)) {
        return '已通过';
      }
      return '未通过';
    }
  },
  methods: {
    startCountdown() {
      if (this.timer) clearInterval(this.timer);
      this.timer = setInterval(() => {
        this.timeRemaining--;
        if (this.timeRemaining <= 0) {
          clearInterval(this.timer);
          this.isAutoSubmitted = true;

          this.confirmSubmit();
          this.$message.info('时间到，已自动提交！');
        }
      }, 1000);
    },
    formatCountdown(seconds) {
      const minutes = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    },
    fetchQuestion() {
      this.currentQuestion = this.questionIds[this.currentQuestionIndex];
      this.correctAnswers[this.currentQuestionIndex] = this.currentQuestion.answer;
    },
    handleAnswerChange(value) {
      this.selectedOptionLabels[this.currentQuestionIndex] = value;
      this.selectedAnswers[this.currentQuestionIndex] = this.currentQuestion[`option${value}`];
    },
    nextQuestion() {
      this.currentQuestionIndex++;
      this.fetchQuestion();
    },
    prevQuestion() {
      this.currentQuestionIndex--;
      this.fetchQuestion();
    },
    goToQuestion(index) {
      this.currentQuestionIndex = index;
      this.fetchQuestion();
    },
    submitQuiz() {
      for (let index = 0; index < this.questionIds.length; index++) {
        if (!this.selectedAnswers[index]) {
          this.$message.warning("你还有题目没有作答");
          return;
        }
      }
      this.showConfirmDialog = true;
    },
    confirmLeaveAndSubmit() {
      this.leaveConfirmDialog = false;
      this.confirmSubmit();

      if (this.leaveNext) {
        this.leaveNext();
      }
      if (this.redirectTo && this.$route.path !== this.redirectTo) {
        this.$router.push(this.redirectTo);
      }
    },
    confirmSubmit() {
      clearInterval(this.timer);
      this.timer = null;

      this.endTime = Date.now();
      const score = this.calculateScore();
      let status = '未通过';
      if (this.subject === '科目一' && score >= 90) {
        status = '已通过';
      } else if (this.subject === '科目四' && score >= 80) {
        status = '已通过';
      }
      const submissionData = {
        registrationId: localStorage.getItem("registrationId"),
        subject: this.subject,
        score: score,
        examDate: this.formatDate(this.startTime),
        status: status
      };

      this.$request.post("/exam_scores/add", submissionData)
          .then(res => {
            if (res.code === 200 && res.success) {
              this.$message.success("考试记录提交成功");
              if(status === '已通过' && this.subject === '科目一'){
                const registrationId = localStorage.getItem('registrationId');
                const courseName = '科目二';
                const addHours = 0;
                const url = `/learning_progress/save-or-update?registrationId=${encodeURIComponent(registrationId)}&courseName=${encodeURIComponent(courseName)}&addHours=${addHours}`;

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
              this.$message.error(res.msg || "提交失败，请重试");
            }
            this.score = score;
            this.showConfirmDialog = false;
            this.showResultDialog = true;
          })
          .catch(error => {
            console.error("提交考试记录出错:", error);
            this.$message.error("网络错误，提交失败");
          });
    },
    calculateScore() {
      this.score = 0;
      for (let index = 0; index < this.questionIds.length; index++) {
        if (this.selectedAnswers[index] === this.correctAnswers[index]) {
          this.score += this.questionScore;
        }
      }
      return this.score;
    },
    formatDate(timestamp) {
      const date = new Date(timestamp);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    formatTime(seconds) {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    },
    formatDate2(timestamp) {
      const date = new Date(timestamp);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');

      return `${year}年${month}月${day}日 ${hours}时${minutes}分${seconds}秒`;
    },
    loadQuestions() {
      const subject = this.$route.query.subject;
      let apiUrl = '';
      if (subject === '1') {
        apiUrl = '/questions/first-ten';
      } else if (subject === '4') {
        apiUrl = '/questions/first-five';
      } else {
        this.$message.error('未知的科目类型');
      }
      return new Promise((resolve, reject) => {
        this.$request.get(apiUrl)
            .then(res => {
              if (res.code === 200 && res.success) {
                this.questionIds = res.data;
                this.fetchQuestion();
                resolve();
              } else {
                this.$message.error(res.msg || "获取题目失败");
                reject(new Error(res.msg));
              }
            })
            .catch(error => {
              console.error("请求错误:", error);
              this.$message.error("获取题目失败");
              reject(error);
            });
      });
    },
    goToNextPage() {
      this.isAutoSubmitted = true;
      if (this.redirectTo && this.$route.path !== this.redirectTo) {
        this.$router.push(this.redirectTo);
      }
    },
    cancelLeave() {
      this.leaveConfirmDialog = false;
    }
  },
  beforeRouteLeave(to, from, next) {
    const allAnswered = this.selectedAnswers.every(answer => answer !== null && answer !== '');
    if (this.isAutoSubmitted || allAnswered) {
      next();
    } else {
      this.leaveConfirmDialog = true;
      this.leaveTo = to;
      this.leaveNext = () => next();
      next(false);
    }
  },
  mounted() {
    const subject = this.$route.query.subject;
    this.examName = subject === '1' ? '科目一交通法规与道路安全考试' : '科目四安全文明考试';
    this.subject = subject === '1' ? '科目一' : '科目四';
    this.questionScore = subject === '1' ? 10 : 20;

    const countdownMinutes = subject === '1' ? 1 : 10;
    this.countdown = countdownMinutes * 60;
    this.timeRemaining = this.countdown;

    this.loadQuestions()
        .then(() => {
          this.selectedOptionLabels = new Array(this.questionIds.length).fill(null);
          this.selectedAnswers = new Array(this.questionIds.length).fill(null);
          this.startTime = Date.now();
          this.startCountdown();
        })
        .catch(err => {
          console.error("加载题目失败", err);
        });
  },
  beforeUnmount() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
};
</script>

<style scoped>
.study-container {
  display: flex;
  flex-direction: column;
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.header-row {
  margin-bottom: 20px;
}

.exam {
  flex: 1;
  overflow-y: auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.card {
  width: 80%;
  margin: 0 2.5%;
  max-height: 90vh; /* 防止卡片超出屏幕 */
  overflow-y: auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.question-content {
  font-size: 30px;
}

.options-container {
  display: flex;
  flex-direction: column;
}

.option-item {
  width: 100%;
  box-sizing: border-box;
  padding: 10px;
}

:deep(.option-item .el-radio__label) {
  font-size: 25px !important;
}
.header-row h2 {
  margin-bottom: 10px;
}
.header-row p {
  font-weight: bold;
  color: #e60012;
}
</style>