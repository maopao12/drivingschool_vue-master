<template>
  <div class="study-container">
    <el-row :gutter="20" class="header-row">
      <el-col :span="24">
        <h2 class="page-title">刷题</h2>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="subject-cards">
      <div class="exam">
        <!-- 答题卡片 -->
        <el-card class="card">
          <div class="header">
            <h2>答题页面</h2>
          </div>
          <div v-if="currentQuestion">
            <p class="question-content">{{ currentQuestionIndex + 1 }}. {{ currentQuestion.content }}</p>
            <el-radio-group v-model="selectedOptionLabels[currentQuestionIndex]" class="options-container"
                            @change="handleAnswerChange">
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

          <!-- 切换上下题按钮 -->
          <div class="navigation-buttons" style="display: flex; justify-content: center; margin-top: 20px;">
            <el-button :disabled="currentQuestionIndex === 0" @click="prevQuestion">上一题</el-button>
            <el-button :disabled="currentQuestionIndex === questionIds.length - 1" style="margin-left: 10px;"
                       @click="nextQuestion">下一题
            </el-button>
          </div>

          <el-progress :percentage="progress"/>

          <!-- 新增内容：答案反馈 -->
          <div v-if="selectedOptionLabels[currentQuestionIndex]" class="answer-feedback">
            <div>
              <strong>你的选择：</strong>
                <span :class="{
                  'correct-answer': currentQuestion[`option${selectedOptionLabels[currentQuestionIndex]}`] === currentQuestion.answer,
                  'wrong-answer': currentQuestion[`option${selectedOptionLabels[currentQuestionIndex]}`] !== currentQuestion.answer}">
                  {{ selectedOptionLabels[currentQuestionIndex] }}: {{ currentQuestion[`option${selectedOptionLabels[currentQuestionIndex]}`] }}
                </span>
            </div>
            <div>
              <strong>正确答案：</strong>
                <span class="correct-answer">
                  {{ correctAnswerLabel }}: {{ currentQuestion.answer }}
                </span>
              </div>
            <div>
              <strong>解析：</strong>
              <p>{{ currentQuestion.analysis || "暂无解析" }}</p>
            </div>
          </div>
        </el-card>
      </div>
    </el-row>
  </div>
</template>

<script>
export default {
  name: "questionView",
  data() {
    return {
      subject:'',
      questionIds: [],
      currentQuestionIndex: 0,
      currentQuestion: null,
      selectedOptionLabels: [],
      selectedAnswers: [],
      correctAnswers: [],
      completedHours: 0,
    };
  },
  computed: {
    correctAnswerLabel() {
      return this.getAnswerLabel(this.currentQuestion.answer);
    },
    progress() {
      const totalQuestions = this.questionIds.length;
      return totalQuestions > 0 ? Math.floor(((this.currentQuestionIndex + 1) / totalQuestions) * 100) : 0;
    }
  },
  methods: {
    async fetchCompletedHours() {
      try {
        const registrationId = localStorage.getItem('registrationId');
        const response = await this.$request.get(`/learning_progress/full?registrationId=${registrationId}`);

        if (response.code === 200 && response.success) {
          const subject = this.$route.query.subject === '1' ? '科目一' : '科目四';
          const progress = response.data.find(item => item.courseName === subject);

          if (progress) {
            this.completedHours = progress.completedHours || 0;
            this.currentQuestionIndex = this.completedHours > 0 ? this.completedHours : 0;

            console.log(`【${subject}】已完成题数：`, this.completedHours);
          } else {
            this.completedHours = 0;
            this.currentQuestionIndex = 0;
            console.log(`未找到【${subject}】的学习进度`);
          }
        } else {
          this.$message.error("获取学习进度失败：" + (response.msg || ""));
        }
      } catch (error) {
        console.error("请求出错：", error);
        this.$message.error("网络错误，无法获取学习进度");
      }
    },
    saveLearningProgress() {
      const registrationId = localStorage.getItem('registrationId');
      const courseName = this.subject;
      const addHours = this.currentQuestionIndex+1;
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
    },
    fetchQuestion() {
      if (!this.questionIds || !this.questionIds.length) return;

      const index = this.currentQuestionIndex;
      if (index >= 0 && index < this.questionIds.length) {
        this.currentQuestion = this.questionIds[index];
        this.correctAnswers[index] = this.currentQuestion.answer;

        // 如果该题已经完成（已完成题数 > 当前题号），则默认显示正确答案
        if (
            this.completedHours != null &&
            this.completedHours > 0 &&
            this.currentQuestionIndex <= this.completedHours - 1
        ) {
          // 获取正确答案标签 A/B/C/D
          const correctLabel = this.getAnswerLabel(this.currentQuestion.answer);
          this.selectedOptionLabels[index] = correctLabel;
        }
      } else {
        this.$message.warning("超出题目范围");
      }
    },
    handleAnswerChange(value) {
      this.selectedOptionLabels[this.currentQuestionIndex] = value;
      this.selectedAnswers[this.currentQuestionIndex] = this.currentQuestion[`option${value}`];
      this.saveLearningProgress();
    },
    nextQuestion() {
      this.currentQuestionIndex++;
      this.fetchQuestion();
    },
    prevQuestion() {
      this.currentQuestionIndex--;
      this.fetchQuestion();
    },
    loadQuestions() {
      return new Promise((resolve, reject) => {
        this.$request.get(`/questions/all`)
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
    getAnswerLabel(answerContent) {
      const options = ['A', 'B', 'C', 'D'];
      for (const label of options) {
        if (this.currentQuestion[`option${label}`] === answerContent) {
          return label;
        }
      }
      return null; // 没找到匹配项
    }
  },
  mounted() {
    const subject = this.$route.query.subject;
    this.subject = subject === '1' ? '科目一' : '科目四';
    this.fetchCompletedHours();
    this.loadQuestions()
        .then(() => {
          this.selectedOptionLabels = new Array(this.questionIds.length).fill(null);
          this.selectedAnswers = new Array(this.questionIds.length).fill(null);
          this.correctAnswers = new Array(this.questionIds.length).fill(null);
          this.fetchQuestion();
          this.startTime = Date.now();
        })
        .catch(err => {
          console.error("加载题目失败", err);
        });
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
  max-height: 90vh;
  overflow-y: auto;
  transition: all 0.3s ease-in-out;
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

.answer-feedback {
  margin-top: 20px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
  font-size: 16px;
}

.answer-feedback div {
  margin-bottom: 10px;
}

.correct-answer {
  color: green;
  font-weight: bold;
}

.wrong-answer {
  color: red;
  font-weight: bold;
}
</style>