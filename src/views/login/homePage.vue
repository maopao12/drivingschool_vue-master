<template>
  <div class="home-page">
    <!-- 宣传部分 -->
    <section class="hero">
      <div class="hero-content">
        <h1>专业驾校，成就驾驶梦想</h1>
        <p>经验丰富的教练，优质的教学服务，助您轻松拿证</p>
        <el-button type="primary" @click="goToRegister">立即报名</el-button>
        <!-- 修改 AI 按钮点击事件，调整按钮样式 -->
        <el-button 
          type="success" 
          size="large" 
          @click.native="checkUserIdAndShowAI"
          icon="el-icon-question"
        >
          AI 小助手
        </el-button>
        <!-- AI 对话弹窗 -->
        <el-dialog
          title="AI 对话"
          :visible.sync="showAIDialog"
          width="50%" 
          :append-to-body="true"
          custom-class="ai-dialog"
        >
          <!-- 对话内容区域 -->
          <div class="ai-chat-area">
            <h4>请输入信息交流吧！</h4>
            <div class="chat-messages">
              <!-- 动态渲染消息 -->
              <div v-for="(message, index) in messages" :key="index" :class="['message', message.type]">
                {{ message.content }}
              </div>
            </div>
            <!-- 输入区域 -->
            <div class="chat-input">
              <el-input
                v-model="aiInput"
                placeholder="输入你的问题"
                @keyup.enter="sendMessage"
              ></el-input>
              <el-button type="primary" @click="sendMessage">发送</el-button>
            </div>
          </div>
        </el-dialog>
      </div>
    </section>

    <!-- 服务介绍 -->
    <section class="services">
      <h2>我们的服务</h2>
      <div class="service-list">
        <div class="service-item">
          <i class="el-icon-document"></i>
          <h3>理论培训</h3>
          <p>专业讲师授课，全面讲解交通法规和驾驶知识</p>
        </div>
        <div class="service-item">
          <i class="el-icon-truck"></i>
          <h3>实操训练</h3>
          <p>多种车型供您选择，充足的练车时间</p>
        </div>
        <div class="service-item">
          <i class="el-icon-star-on"></i>
          <h3>优质服务</h3>
          <p>一对一专属教练，全程跟踪指导</p>
        </div>
      </div>
    </section>

    <!-- 新增教练信息展示模块 -->
    <section class="coaches">
      <h2>优秀教练</h2>
      <div class="coach-list">
        <div v-for="coach in coaches" :key="coach.id" class="coach-item">
          <el-avatar :size="150" :src="coach.avatarUrl" class="coach-avatar">
            {{ coach.name || '教' }}
          </el-avatar>
          <h3>{{ coach.name }}</h3>
          <!-- <el-tag type="info">{{ coach.gender === '男' ? '男' : '女' }}</el-tag> -->
          <!-- <el-tag type="success">{{ moment(coach.createdAt).fromNow(true) }} 教龄</el-tag> -->
          <el-tag type="info">{{ coach.licenseType }}</el-tag>
          <el-tag type="info">{{ "平均星级："+coach.avgRating+"星" }}</el-tag>
          <p>{{ coach.introduction }}</p>
        </div>
      </div>
    </section>

    <section class="testimonials">
      <h2>学员评价</h2>
      <el-carousel :interval="4000" type="card" height="300px">
        <el-carousel-item v-for="item in testimonials" :key="item.reviewId">
          <div class="testimonial-item">
            <p>{{ item.comment }}</p>
            <span>{{ item.username }}</span>
            <br>
            <span>{{ "学员评分:" + item.rating + "分"}}</span>
          </div>
        </el-carousel-item>
      </el-carousel>
    </section>

    <!-- 页脚 -->
    <footer class="footer">
      <p>&copy; 2025 驾校管理系统. 保留所有权利.</p>
    </footer>
  </div>
</template>

<script>
import moment from 'moment'
import 'moment/dist/locale/zh-cn'; 
export default {
  name: 'HomePage',
  data() {
    return {
      coaches: [], // 存储教练信息
      showAIDialog: false, // 控制 AI 对话弹窗的显示与隐藏
      aiInput: '', // 存储用户输入的 AI 对话内容      
      testimonials: [
        { id: 1, content: '在这家驾校学车很愉快，教练很耐心，让我顺利拿到驾照。', name: '张*' },
        { id: 2, content: '驾校环境好，车辆新，教学质量高，推荐给大家。', name: '袁**' },
        { id: 3, content: '感谢驾校的教练们，让我轻松掌握驾驶技能。', name: '王**' },
        { id: 4, content: '非常好驾校，使我车轮旋转。', name: '罗**' },
      ],
      messages: [],
      currentAIMessageIndex: null // 用于记录当前 AI 消息的索引
    };
  },
  mounted() {
    moment.locale('zh-cn'); 
    this.getCoach(); // 组件挂载时获取教练信息
  },
  methods: {
    moment: moment,
    goToRegister() {
      this.$router.push('/loginDemo');
    },
    getCoach() {
      this.$request.get('/reviews/rankings').then(res => {
        console.log(res);
        if (res.code === 200) {
          this.coaches = res.data; // 假设教练信息在 res.data.list 里
          this.testimonials = res.data[0].reviews; // 假设教练信息在 res.data.list 里
        } else {
          this.$message.error(res.msg || '获取教练信息失败');
        }
      });
    },
    sendMessage() {
      if (this.aiInput.trim()) {
        // 添加用户消息
        this.messages.push({ type: 'user-message', content: this.aiInput });
        // 添加正在加载的占位消息
        this.currentAIMessageIndex = this.messages.length;
        this.messages.push({ type: 'ai-message', content: '正在加载...' });
        this.fetchStreamData(this.aiInput);
        this.aiInput = '';
      }
    },
    fetchStreamData(message) {
      const userId = localStorage.getItem('userId');
      if (!userId || userId.trim() === '') {
        this.$message.warning('请登录后再使用 AI 功能');
        return;
      }

      const encodedMessage = encodeURIComponent(message);
      const baseURL = this.$request.defaults.baseURL; 
      const url = `${baseURL}/ai/stream?userId=${userId}&message=${encodedMessage}`;

      const eventSource = new EventSource(url);
      let isFirstMessage = true;

      eventSource.onmessage = (event) => {
        if (isFirstMessage) {
          // 收到第一条消息时，替换正在加载的提示
          this.messages[this.currentAIMessageIndex].content = event.data;
          isFirstMessage = false;
        } else {
          // 后续消息追加内容
          this.messages[this.currentAIMessageIndex].content += event.data;
        }
        this.$forceUpdate(); // 强制更新视图
      };
      this.clearAISession();

      eventSource.onerror = (error) => {
        console.error('Error fetching stream data:', error);
        // 出错时显示错误提示
        this.messages[this.currentAIMessageIndex].content = '加载失败，请重试';
        eventSource.close();
      };

      eventSource.onclose = () => {
        this.clearAISession();
      };
    },
    checkUserIdAndShowAI() {
      const userId = localStorage.getItem('userId');
      if (!userId || userId.trim() === '') {
        this.$message.warning('请登录后再使用 AI 功能');
        return;
      }
      this.showAIDialog = true;
    },
    // 新增清除 AI 会话的方法
    clearAISession() {
      const userId = localStorage.getItem('userId');
      if (!userId || userId.trim() === '') {
        this.$message.warning('用户 ID 不存在，无法清除 AI 会话');
        return;
      }
      const baseURL = this.$request.defaults.baseURL; 
      const clearUrl = `${baseURL}/ai/clear?userId=${userId}`;
      this.$request.get(clearUrl)
        .then(response => {
          console.log('AI 会话清除成功', response);
          // this.$message.success('AI 会话清除成功');
        })
        .catch(error => {
          console.error('AI 会话清除失败', error);
          // this.$message.error('AI 会话清除失败，请重试');
        });
    }
  }
};
</script>

<style scoped>
.home-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.hero {
  background-image: url('@/assets/img/login01.png');
  background-size: cover;
  background-position: center;
  height: 600px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-content {
  text-align: center;
  color: #fff;
}

.hero-content h1 {
  font-size: 48px;
  margin-bottom: 20px;
}

.hero-content p {
  font-size: 24px;
  margin-bottom: 40px;
}

.services {
  padding: 60px 20px;
  text-align: center;
}

.service-list {
  display: flex;
  justify-content: space-around;
  margin-top: 40px;
}

.service-item {
  width: 30%;
  padding: 20px;
}

.service-item i {
  font-size: 48px;
  color: #409EFF;
  margin-bottom: 20px;
}

.service-item h3 {
  font-size: 24px;
  margin-bottom: 20px;
}

.coaches {
  padding: 60px 20px;
  text-align: center;
  background-color: #fff;
}

.coach-list {
  display: flex;
  justify-content: space-around;
  margin-top: 40px;
  flex-wrap: wrap;
}

.coach-item {
  width: 22%;
  padding: 20px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border-radius: 12px;
  margin-bottom: 20px;
}

.coach-avatar {
  border: 3px solid #409EFF;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.coach-item h3 {
  font-size: 24px;
  margin-bottom: 10px;
}

.coach-item .el-tag {
  margin: 0 5px 10px;
}

.coach-item p {
  font-size: 14px;
  color: #606266;
}
.testimonials {
  padding: 60px 20px;
  text-align: center;
  background-color: #f0f2f5;
}

.testimonial-item {
  padding: 20px;
}

.testimonial-item p {
  font-size: 18px;
  margin-bottom: 20px;
}

.testimonial-item span {
  font-size: 16px;
  font-weight: bold;
}

.footer {
  background-color: #545c64;
  color: #fff;
  text-align: center;
  padding: 20px;
}

  .ai-dialog {
    position: fixed;
    right: 0;
    top: 0;
    height: 70vh; /* 进一步缩短高度，原 80vh */
    margin: 0;
    border-radius: 0;
  }

  .ai-chat-area {
    display: flex;
    flex-direction: column;
    height: calc(70vh - 60px); /* 对应调整聊天区域高度 */
  }

  .chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 10px;
  }

  .message {
    margin-bottom: 10px;
    padding: 8px;
    border-radius: 4px;
  }

  .user-message {
    background-color: #e6f7ff;
    text-align: right;
  }

  .ai-message {
    background-color: #f0f0f0;
  }

  .chat-input {
    display: flex;
    gap: 10px;
    padding: 10px;
    border-top: 1px solid #dcdfe6;
  }

/* 为 AI 按钮添加额外样式 */
.hero-content .el-button:last-child {
  margin-left: 15px; /* 与前一个按钮保持间距 */
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); /* 添加阴影效果 */
  transition: all 0.3s ease; /* 添加过渡动画 */
}

.hero-content .el-button:last-child:hover {
  transform: translateY(-2px); /* 悬停时上移 */
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15); /* 悬停时增强阴影 */
}
</style>