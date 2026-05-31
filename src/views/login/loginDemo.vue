<template>
  <div class="login-container">
    <!-- 左侧轮播图 -->
    <div class="carousel-container">
      <el-carousel height="100%" :interval="3000" arrow="always" indicator-position="outside" :autoplay="true" trigger="hover">
        <el-carousel-item v-for="item in carouselImages" :key="item.id">
          <div class="carousel-item">
            <img :src="item.url" :alt="item.title" class="carousel-image">
            <div class="carousel-overlay"></div>
            <div class="carousel-caption">
              <h3>{{ item.title }}</h3>
              <p>{{ item.description }}</p>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </div>

    <!-- 右侧登录表单 -->
    <div class="form-container">
      <el-card class="login-card">
        <h2>驾校管理系统</h2>
        
        <!-- 登录表单 -->
        <el-form v-if="currentForm === 'login'" :model="loginForm" :rules="loginRules" ref="loginForm" label-width="80px" class="login-form">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="loginForm.username" placeholder="请输入用户名"></el-input>
          </el-form-item>
          
          <el-form-item label="密码" prop="password">
            <el-input v-model="loginForm.password" type="password" placeholder="请输入密码"></el-input>
          </el-form-item>

          <el-form-item label="验证码" prop="captchaUuid">
            <img :src="'data:image/png;base64,'+this.image" alt="Base64 图片">
            <el-input v-model="loginForm.captchaAnswer" placeholder="请输入验证码"></el-input>
          </el-form-item>

          <el-form-item label="用户类型" prop="role_id">
            <el-select v-model="loginForm.role_id" placeholder="请选择用户类型" style="width: 100%">
              <el-option label="学员" :value="0"></el-option>
              <el-option label="教练" :value="1"></el-option>
              <el-option label="管理员" :value="2"></el-option>
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="handleLogin" style="width: 100%">登录</el-button>
          </el-form-item>
          
          <el-form-item>
            <el-button type="text" @click="switchToRegister">还没有账号？学员点此注册</el-button>
          </el-form-item>
          <el-form-item>
            <el-button type="text" @click="switchToforget">忘记账号？进行找回</el-button>
          </el-form-item>
        </el-form>

        <!-- 注册表单 -->
        <el-form v-else-if="currentForm === 'register'" :model="registerForm" :rules="registerRules" ref="registerForm" label-width="100px" class="register-form">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="registerForm.username" placeholder="请输入用户名"></el-input>
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input v-model="registerForm.password" type="password" placeholder="请输入密码"></el-input>
          </el-form-item>

          <el-form-item label="姓名" prop="name">
            <el-input v-model="registerForm.name" placeholder="请输入真实姓名"></el-input>
          </el-form-item>

          <el-form-item label="性别" prop="gender">
            <el-radio-group v-model="registerForm.gender">
              <el-radio label="男">男</el-radio>
              <el-radio label="女">女</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="身份证号" prop="idCardNumber">
            <el-input v-model="registerForm.idCardNumber" placeholder="请输入身份证号"></el-input>
          </el-form-item>

          <el-form-item label="手机号码" prop="phoneNumber">
            <el-input v-model="registerForm.phoneNumber" placeholder="请输入手机号码"></el-input>
          </el-form-item>

          <!-- <el-form-item label="电子邮箱" prop="email">
            <el-input v-model="registerForm.email" placeholder="请输入电子邮箱"></el-input>
          </el-form-item> -->

          <el-form-item label="出生日期" prop="dateOfBirth">
            <el-date-picker v-model="registerForm.dateOfBirth" type="date" placeholder="选择出生日期"></el-date-picker>
          </el-form-item>

          <!-- <el-form-item label="地址" prop="address">
            <el-input 
              v-model="registerForm.address" 
              type="textarea" 
              placeholder="请输入详细地址">
            </el-input>
          </el-form-item> -->

          <el-form-item>
            <el-button type="primary" @click="handleRegister" style="width: 100%">注册</el-button>
          </el-form-item>

          <el-form-item>
            <el-button type="text" @click="switchToLogin">已有账号？返回登录</el-button>
          </el-form-item>         
        </el-form>

        <!-- 找回密码表单 -->
        <el-form v-else-if="currentForm === 'forget'" :model="forgetForm" :rules="forgetRules" ref="forgetForm" label-width="100px" class="forget-form">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="forgetForm.username" placeholder="请输入注册时使用的用户名"></el-input>
          </el-form-item>

          <el-form-item label="手机号码" prop="phoneNumber">
            <el-input v-model="forgetForm.phoneNumber" placeholder="请输入注册时使用的手机号码"></el-input>
          </el-form-item>
        
          <el-form-item label="电子邮箱" prop="email">
            <el-input v-model="forgetForm.email" placeholder="请输入注册时使用的电子邮箱"></el-input>
          </el-form-item>
        
          <el-form-item>
            <el-button type="primary" @click="handleforget" style="width: 100%">找回密码</el-button>
          </el-form-item>
        
          <el-form-item>
            <el-button type="text" @click="switchToLogin">已有账号？返回登录</el-button>
          </el-form-item>
        </el-form>
        
      </el-card>
    </div>
  </div>
</template>

<script>
export default {
  name: 'LoginDemo',
  data() {
    // 自定义验证规则
    const validatePassword = (rule, value, callback) => {
      if (value.length < 6) {
        callback(new Error('密码长度不能小于6位'))
      } else {
        callback()
      }
    }

    const validateIdCard = (rule, value, callback) => {
      const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
      if (!reg.test(value)) {
        callback(new Error('请输入正确的身份证号码'))
      } else {
        callback()
      }
    }

    const validatePhone = (rule, value, callback) => {
      const reg = /^1[3-9]\d{9}$/
      if (!reg.test(value)) {
        callback(new Error('请输入正确的手机号码'))
      } else {
        callback()
      }
    }

    // 新增年龄验证规则
    const validateAge = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请选择出生日期'))
        return
      }
      const birthDate = new Date(value)
      const now = new Date()
      let age = now.getFullYear() - birthDate.getFullYear()
      const monthDiff = now.getMonth() - birthDate.getMonth()
      if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDate.getDate())) {
        age--
      }
      if (age < 18) {
        callback(new Error('年龄太小，不能报考驾校'))
      } else {
        callback()
      }
    }

    return {
      image:'',
      currentForm: 'login',
      loginForm: {
        username: '',
        password: '',
        captchaUuid:'',
        captchaAnswer:'',
        role_id: ''
      },
      registerForm: {
        username: '',
        password: '',
        role_id: 0, // 默认为学员
        name: '',
        gender: '',
        idCardNumber: '',
        phoneNumber: '',
        email: '',
        address: '',
        dateOfBirth: ''
      },
      // 在data()中新增forgetForm字段
      forgetForm: {
        username: '',
        phoneNumber: '',
        email: ''
      },      
      loginRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { validator: validatePassword, trigger: 'blur' }
        ],
        role_id: [
          { required: true, message: '请选择用户类型', trigger: 'change' }
        ]
      },
      registerRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { validator: validatePassword, trigger: 'blur' }
        ],
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' }
        ],
        gender: [
          { required: true, message: '请选择性别', trigger: 'change' }
        ],
        idCardNumber: [
          { required: true, message: '请输入身份证号码', trigger: 'blur' },
          { validator: validateIdCard, trigger: 'blur' }
        ],
        phoneNumber: [
          { required: true, message: '请输入手机号码', trigger: 'blur' },
          { validator: validatePhone, trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入邮箱地址', trigger: 'blur' },
          { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
        ],
        dateOfBirth: [
          { required: true, message: '请选择出生日期', trigger: 'change' },
          { validator: validateAge, trigger: 'change' }
        ],
        address: [
          { required: true, message: '请输入地址', trigger: 'blur' }
        ]
      },
      // 在data()中新增forgetRules字段
      forgetRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
        ],        
        phoneNumber: [
          { required: true, message: '请输入手机号码', trigger: 'blur' },
          { validator: validatePhone, trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入邮箱地址', trigger: 'blur' },
          { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
        ]
      },
      carouselImages: [
        {
          id: 1,
          url: require('@/assets/img/pic1.png'),
          title: '一流教练团队',
          description: '经验丰富，耐心指导'
        },
        {
          id: 2,
          url: require('@/assets/img/pic2.png'),
          title: '专业驾驶培训',
          description: '规范教学，安全至上'
        },
        {
          id: 3,
          url: require('@/assets/img/pic3.png'),
          title: '专业驾驶培训',
          description: '灵活排课，贴心服务'
        }
      ],
    }
  },
  mounted() {
    this.cap(); // 加载验证码信息
  },  
  methods: {

    cap() {
        this.$request.get(`/login_captcha/captcha`)
        .then(res => {
          if(res.code === 200){
            this.loginForm.captchaUuid = res.data.uuid;
            this.image = res.data.image;
            // console.log("验证uuid:", this.loginForm.captchaUuid);
          }
        }).catch(error => {
          console.error("验证码数据请求失败:", error);
        });      
    },
    // 切换到注册界面
    switchToRegister() {
      this.currentForm = 'register'
      this.$nextTick(() => {
      if (this.$refs.registerForm) {
        this.$refs.registerForm.resetFields();
      }
      });
    },
    // 切换到忘记密码界面
    switchToforget() {
      this.currentForm = 'forget'
      this.$nextTick(() => {
      if (this.$refs.forgetForm) {
        this.$refs.forgetForm.resetFields();
      }
      });      
    },
    // 返回登录界面
    switchToLogin() {
      this.currentForm = 'login'
      this.$nextTick(() => {
      if (this.$refs.loginForm) {
        this.$refs.loginForm.resetFields();
      }
      }); 
    },    
    // 处理登录
    handleLogin() {
      this.$refs.loginForm.validate(async (valid) => {
        if (!valid) return; // 验证不通过直接退出
        try {
          localStorage.removeItem('token');
          localStorage.removeItem('roleId');
          // console.log('用户角色ID:', this.loginForm.role_id);

          // 发送请求（统一使用 async/await）
          const response = await this.$request.post(
            `/users/login/${this.loginForm.role_id}`,
            this.loginForm
          );
          console.log(response)
          // 处理业务逻辑状态码
          if (response.code === 200) {
            this.handleLoginSuccess(response.data);
            // const roleId = localStorage.getItem('roleId'); // 转换为数字
            const roleId = localStorage.getItem('roleId').replace(/"/g, '')
            // console.log('角色ID1:', roleId);
            // console.log('角色ID2:', localStorage.getItem('roleId'));
            // console.log('角色ID3:', this.loginForm.role_id);
            const roleRoutes = {
              0: '/userDemo',
              1: '/coachDemo',
              2: '/adminDemo'
            };
            const route = roleRoutes[roleId];
            // console.log('路由:', localStorage.getItem('roleId'));
            this.$message.success('登录成功');
            if (!route) {
              throw new Error('无效的角色ID');
            }
            this.$router.push(route || '/');
          } else {
            // 显式抛出业务错误，让外层 catch 捕获
            throw new Error(response.message || '用户名或密码或验证码错误');
          }
        } catch (error) {
          console.error('登录失败:', error);
          // 统一处理错误（包括网络错误和业务错误）
          this.$message.error(error.message || '登录失败，请重试');
        }
      });
    },
    // 处理注册
    handleRegister() {
      this.$refs.registerForm.validate(async (valid) => {
        if (valid) {
          try {
            console.log('注册信息:', this.registerForm);
            // 发送请求（统一使用 async/await）
            const response = await this.$request.post(
              `/users`,
              this.registerForm
            );
            console.log(response)
            // 处理业务逻辑状态码
            if (response.code === 200) {
              this.$message.success('注册成功');
              this.switchToLogin()
            } else {
              // 显式抛出业务错误，让外层 catch 捕获
              throw new Error(response.message || '注册失败，请重试');
            }
          } catch (error) {
            this.$message.error('注册失败，请重试')
          }
        }
      })
    },
    // 在methods中添加找回密码方法
    handleforget() {
      this.$refs.forgetForm.validate(async (valid) => {
        if (valid) {
          try {
            console.log('找回密码信息:', this.forgetForm);
            // 发送请求（统一使用 async/await）
            const response = await this.$request.post(
              `/users/user/reset-password`,
              this.forgetForm
            );
            console.log(response)
            // 处理业务逻辑状态码
            if (response.code === 200) {
              this.$message.success('密码已重置为初始密码：123456');
              this.switchToLogin()
            } else {
              // 显式抛出业务错误，让外层 catch 捕获
              throw new Error(response.message || '找回密码失败，请重试');
            }
          } catch (error) {
            this.$message.error('找回密码失败，请重试')
          }
        }
      })
    },
    handleLoginSuccess(token) {
      // 将 token 存储在 localStorage 中
      localStorage.clear();
      localStorage.setItem("token", JSON.stringify(token));
      // 解析 JWT 令牌
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

      try {
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        // console.log('原始 payload:', jsonPayload);
        const {userId, phoneNumber, gender, email, roleId, username,name } = JSON.parse(jsonPayload);
        localStorage.setItem("userId",`${userId}`)
        localStorage.setItem("phoneNumber", `${phoneNumber}`);
        localStorage.setItem("gender",`${gender}`)
        localStorage.setItem("email", `${email}`);
        localStorage.setItem("roleId", `"${roleId}"`);
        localStorage.setItem("username", `"${username}"`);
        localStorage.setItem("name",`"${name}"`)
        this.$message.success("登录成功");
      } catch (error) {
        console.error("解析 JWT 失败:", error);
        this.$message.error("登录失败，令牌解析错误");
      }
    },

  }
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  background-color: #f5f7fa;
}

.carousel-container {
  flex: 1;
  height: 100vh;
  overflow: hidden;
  position: relative;
}

.carousel-item {
  height: 100%;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.carousel-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.1s ease;
}

.carousel-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.2); /* 降低遮罩层透明度 */
}

.carousel-caption {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #fff;
  z-index: 2;
  width: 80%;
  max-width: 600px;
}

.carousel-caption h3 {
  font-size: 32px;
  margin-bottom: 20px;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.carousel-caption p {
  font-size: 18px;
  margin: 0;
  line-height: 1.5;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.form-container {
  width: 480px;
  display: flex;
  align-items: center;
  padding: 40px;
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  position: relative;
  box-shadow: -5px 0 15px rgba(0, 0, 0, 0.1);
}

.login-card {
  width: 100%;
  padding: 30px;
  background: #ffffff;
  border-radius: 15px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.05);
}

.login-card h2 {
  text-align: center;
  margin-bottom: 25px;
  color: #2c3e50;
  font-size: 28px;
  font-weight: 600;
  position: relative;
}

.login-card h2::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 3px;
  background: linear-gradient(90deg, #409EFF, #53a8ff);
  border-radius: 3px;
}

/* 表单项样式 */
.el-form-item {
  margin-bottom: 15px;
}

/* 注册表单特殊样式 */
.el-form:not(.login-form) .el-form-item {
  margin-bottom: 12px;
}

/* 最后一个表单项保持一定间距 */
.el-form-item:last-child {
  margin-bottom: 20px;
}

/* 调整按钮上方间距 */
.el-form-item:has(.el-button) {
  margin-top: 20px;
}

.el-input__inner {
  height: 45px;
  line-height: 45px;
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  transition: all 0.3s;
}

.el-input__inner:hover {
  border-color: #409EFF;
}

.el-input__inner:focus {
  border-color: #409EFF;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

/* 按钮样式 */
.el-button--primary {
  height: 45px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 8px;
  background: linear-gradient(135deg, #409EFF 0%, #53a8ff 100%);
  border: none;
  transition: all 0.3s;
}

.el-button--primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.el-button--text {
  margin: 15px auto 0;
  display: block;
  font-size: 14px;
  color: #409EFF;
  transition: all 0.3s;
}

.el-button--text:hover {
  color: #53a8ff;
  transform: translateY(-1px);
}

/* 下拉选择框样式 */
.el-select .el-input__inner {
  cursor: pointer;
}

/* 单选框组样式 */
.el-radio {
  margin-right: 20px;
}

.el-radio__input.is-checked .el-radio__inner {
  background: #409EFF;
  border-color: #409EFF;
}

/* 日期选择器样式 */
.el-date-picker {
  width: 100%;
  margin-bottom: 0;
}

.el-date-picker__header {
  margin: 8px;
}

/* 文本域样式 */
.el-textarea__inner {
  border-radius: 8px;
  min-height: 60px;
  transition: all 0.3s;
}

.el-textarea__inner:hover {
  border-color: #409EFF;
}

.el-textarea__inner:focus {
  border-color: #409EFF;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

/* 表单标签样式 */
.el-form-item__label {
  font-weight: 500;
  color: #2c3e50;
}

/* 添加响应式适配 */
@media screen and (max-width: 768px) {
  .form-container {
    width: 100%;
    padding: 20px;
  }
  
  .login-card {
    padding: 20px;
  }
  
  .login-card h2 {
    font-size: 24px;
  }
}

/* 轮播图箭头和指示器样式 */
.el-carousel__arrow {
  background-color: rgba(0, 0, 0, 0.3);
  border: none;
  width: 36px;
  height: 36px;
}

.el-carousel__arrow:hover {
  background-color: rgba(0, 0, 0, 0.5);
}

.el-carousel__indicators {
  z-index: 2;
}

/* 增强轮播图过渡效果 */
.el-carousel__item {
  transition: all 0.3s ease;
}

.el-carousel__item:hover .carousel-image {
  transform: scale(1.05);
}

/* 优化指示器样式 */
.el-carousel__indicator--horizontal {
  padding: 12px 4px;
}

.el-carousel__button {
  width: 30px;
  height: 3px;
  background-color: rgba(255, 255, 255, 0.7);
  border-radius: 3px;
}

.el-carousel__indicator.is-active .el-carousel__button {
  background-color: #fff;
}

/* 保持原有其他样式不变 */
h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #303133;
}

.el-button--text {
  margin: 0 auto;
  display: block;
}

.el-date-picker {
  width: 100%;
}

/* 修改轮播图组件样式 */
.el-carousel, .el-carousel__container {
  height: 100% !important;
}

.el-carousel__item {
  height: 100%;
}

/* 确保图片容器占满轮播项 */
.el-carousel__item, .carousel-item {
  height: 100%;
  width: 100%;
}
</style>