<template>
  <el-container class="user-container">
    <!-- 顶部导航栏 -->
    <el-header class="header">
      <div class="header-left">
        <h2 @click="goToHome">驾校管理系统</h2>
      </div>
      <div class="header-right">
        <el-dropdown trigger="click">
          <span class="user-info">
            <i class="el-icon-user"></i>
            学员端
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <!-- 使用 @click 并添加调试信息 -->
              <el-dropdown-item @click.native="openUserInfoDialog">个人信息</el-dropdown-item>
              <el-dropdown-item divided @click.native="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container>
      <el-aside width="220px">
        <el-menu
          router
          :default-active="$route.path"
          background-color="#545c64"
          text-color="#fff"
          active-text-color="#ffd04b"
        >
          <el-menu-item index="/userDemo/registrationsPage">
            <i class="el-icon-data-line"></i>
            <span>提交报名单</span>
          </el-menu-item>
          <el-menu-item index="/userDemo/submission_materials">
            <i class="el-icon-data-line"></i>
            <span>提交报名材料</span>
          </el-menu-item>
          <el-menu-item index="/userDemo/student_Instructor">
            <i class="el-icon-data-line"></i>
            <span>选择教练</span>
          </el-menu-item>
          <el-menu-item index="/userDemo/studyPage">
            <i class="el-icon-data-line"></i>
            <span>科目学习</span>
          </el-menu-item>
          <el-menu-item index="/userDemo/myCoach">
            <i class="el-icon-data-line"></i>
            <span>我的教练</span>
          </el-menu-item>          
        </el-menu>
      </el-aside>

      <el-main>
        <router-view></router-view>
      </el-main>
    </el-container>

    <!-- 个人信息弹窗 -->
    <el-dialog
      title="个人信息"
      :visible.sync="showUserInfoDialog"
      width="50%"
    >
      <!-- 绑定验证规则和表单引用 -->
      <el-form :model="userInfo" :rules="rules" ref="userInfoForm" label-width="120px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userInfo.username"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="userInfo.password" type="password"></el-input>
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="userInfo.name"></el-input>
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-select v-model="userInfo.gender" placeholder="请选择性别">
            <el-option label="男" value="男"></el-option>
            <el-option label="女" value="女"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="身份证号" prop="idCardNumber">
          <el-input v-model="userInfo.idCardNumber"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phoneNumber">
          <el-input v-model="userInfo.phoneNumber"></el-input>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="userInfo.email"></el-input>
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="userInfo.address"></el-input>
        </el-form-item>
        <el-form-item label="出生日期" prop="dateOfBirth">
          <el-date-picker v-model="userInfo.dateOfBirth" type="date" placeholder="选择出生日期"></el-date-picker>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showUserInfoDialog = false">取消</el-button>
          <!-- 点击确定时验证表单 -->
          <el-button type="primary" @click="submitForm('userInfoForm')">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </el-container>
</template>

<script>
export default {
  name: 'UserDemo',
  data() {
    // 身份证验证规则
    const validateIdCard = (rule, value, callback) => {
      const idCardReg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
      if (idCardReg.test(value)) {
        callback();
      } else {
        callback(new Error('请输入正确的身份证号'));
      }
    };
    // 手机号验证规则
    const validatePhone = (rule, value, callback) => {
      const phoneReg = /^1[3-9]\d{9}$/;
      if (phoneReg.test(value)) {
        callback();
      } else {
        callback(new Error('请输入正确的手机号'));
      }
    };
    // 邮箱验证规则
    const validateEmail = (rule, value, callback) => {
      const emailReg = /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/;
      if (emailReg.test(value)) {
        callback();
      } else {
        callback(new Error('请输入正确的邮箱'));
      }
    };
    return {
      showUserInfoDialog: false,
      userInfo: {
        username: '',
        name: '',
        password: '',
        gender: '',
        idCardNumber: '',
        phoneNumber: '',
        email: '',
        address: '',
        dateOfBirth: null
      },
      // 定义表单验证规则
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
        ],
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' },
          { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
        ],
        gender: [
          { required: true, message: '请选择性别', trigger: 'change' }
        ],
        idCardNumber: [
          { required: true, message: '请输入身份证号', trigger: 'blur' },
          { validator: validateIdCard, trigger: 'blur' }
        ],
        phoneNumber: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { validator: validatePhone, trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入邮箱', trigger: 'blur' },
          { validator: validateEmail, trigger: 'blur' }
        ],
        address: [
          { required: true, message: '请输入地址', trigger: 'blur' },
          { min: 5, max: 100, message: '长度在 5 到 100 个字符', trigger: 'blur' }
        ],
        dateOfBirth: [
          { required: true, message: '请选择出生日期', trigger: 'change' }
        ]
      }
    };
  },
  methods: {
    goToHome() {
            if (this.$route.path !== '/homePage') {
              this.$router.push('/homePage')
            }           
        },
    getInfo() {
      this.$request.get(`/users/${localStorage.getItem('userId')}`)
        .then(res => {
          if (res.code === 200) {
            this.userInfo = res.data;
          }
        })
        .catch(error => {
          console.error("个人信息请求失败:", error);
        });
    },
    openUserInfoDialog() {
      // console.log('点击个人信息，当前 showUserInfoDialog 值:', this.showUserInfoDialog);
      this.showUserInfoDialog = true;
      this.getInfo();
      // console.log('设置 showUserInfoDialog 为 true 后的值:', this.showUserInfoDialog);
    },
    handleLogout() {
      // console.log('handleLogout')
      // 处理退出登录
      this.$router.push('/');
      localStorage.clear();
    },
    // 提交表单并验证
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.updateUserInfo();
        } else {
          console.log('表单验证失败');
          return false;
        }
      });
    },
    updateUserInfo() {
      // 这里添加更新用户信息的逻辑，比如调用 API
      console.log('更新用户信息:', this.userInfo);
      this.$request.put(`/users/${localStorage.getItem('userId')}`, this.userInfo)
        .then(res => {
          if (res.code === 200) {
            this.$message.success('更新成功');
            this.showUserInfoDialog = false;
          } else {
            this.$message.error('更新失败');
          }
        })
        .catch(error => {
          console.error("更新个人信息请求失败:", error);
        });
    }
  }
}
</script>

<style scoped>
.user-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background-color: #fff;
  border-bottom: 1px solid #dcdfe6;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.header-left h2 {
  margin: 0;
  color: #303133;
  font-size: 18px;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: #303133;
  font-size: 14px;
}

.user-info i {
  margin-right: 8px;
  font-size: 16px;
}

.el-aside {
  background-color: #545c64;
  height: auto;
}

.el-menu {
  border-right: none;
}

.el-main {
  background-color: #f0f2f5;
  padding: 20px;
}

.el-dropdown-menu__item {
  padding: 8px 20px;
  font-size: 14px;
}
</style>