<template>
    <el-container>
      <!-- 顶部导航栏 -->
      <el-header class="header">
        <div class="header-left">
          <h2 @click="goToHome">驾校管理系统</h2>
        </div>
        <div class="header-right">
          <el-dropdown trigger="click">
            <span class="user-info">
              <i class="el-icon-user"></i>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click.native="goToLogin">注册/登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      
        <el-main>
          <router-view></router-view>
        </el-main>      

    </el-container>
</template>

<script>
export default {
    name: 'HomeDemo',
    data() {
      return {

      };
    },
    methods: {
        goToLogin() {
            if (this.$route.path !== '/loginDemo') {
              this.$router.push('/loginDemo')
            } else {
              this.$router.push('/homePage') 
            }
        },
        goToHome() {
            if (this.$route.path !== '/homePage') {
              this.$router.push('/homePage')
            }           
        },

    },
}
</script>

<style scoped>
  .admin-container {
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

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px; /* 添加按钮与标题之间的间距 */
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
    height: calc(100vh - 60px);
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

  .ai-dialog {
    position: fixed;
    right: 0;
    top: 0;
    height: 100vh;
    margin: 0;
    border-radius: 0;
  }

  .ai-chat-area {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 60px);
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
</style>