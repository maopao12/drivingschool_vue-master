<template>
  <div class="user-manage-container">
    <!-- 条件查询区域 -->
    <div class="search-box">
      <el-input
        v-model="searchName"
        placeholder="按姓名搜索"
        clearable
        class="search-input"
        prefix-icon="el-icon-search"
      ></el-input>
      <el-select
        v-model="roleId"
        placeholder="请选择角色"
        clearable
        class="search-select"
        filterable
        allow-create
        default-first-option
      >
        <el-option label="学员" value="0"></el-option>
        <el-option label="教练" value="1"></el-option>
        <el-option label="管理员" value="2"></el-option>
      </el-select>
      <el-button type="primary" @click="fetchUsers" class="search-button">
        搜索
      </el-button>
    </div>

    <!-- 学员信息表格 -->
    <div class="table-container">
      <el-table
        :data="users"
        border
        stripe
        highlight-current-row
        class="user-table"
        empty-text="暂无数据"
      >
        <el-table-column prop="username" label="用户名"></el-table-column>
        <el-table-column prop="name" label="姓名"></el-table-column>
        <el-table-column prop="gender" label="性别"></el-table-column>
        <el-table-column prop="roleId" label="角色">
          <template slot-scope="{ row }">
            {{ roleIdMap[row.roleId] }}
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template slot-scope="{ row }">
            <el-button type="text" @click="showDetail(row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 详情弹窗 -->
    <el-dialog
      :title="`${currentUser.name} 详情`"
      :visible.sync="dialogVisible"
      width="60%"
      class="detail-dialog"
    >
      <el-form :model="currentUser" label-width="150px" class="detail-form">
        <el-form-item label="密码">
          <span class="detail-value">{{ currentUser.password }}</span>
        </el-form-item>
        <el-form-item label="身份证号">
          <span class="detail-value">{{ currentUser.idCardNumber }}</span>
        </el-form-item>
        <el-form-item label="电话号码">
          <span class="detail-value">{{ currentUser.phoneNumber }}</span>
        </el-form-item>
        <el-form-item label="邮箱">
          <span class="detail-value">{{ currentUser.email }}</span>
        </el-form-item>
        <el-form-item label="地址">
          <span class="detail-value">{{ currentUser.address }}</span>
        </el-form-item>
        <el-form-item label="出生日期">
          <span class="detail-value">{{ currentUser.dateOfBirth }}</span>
        </el-form-item>
        <el-form-item label="创建时间">
          <span class="detail-value">{{ currentUser.createdAt }}</span>
        </el-form-item>
        <el-form-item label="更新时间">
          <span class="detail-value">{{ currentUser.updatedAt }}</span>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>

    <!-- 分页 -->
    <el-pagination
      layout="prev, pager, next, jumper, sizes"
      :total="total"
      :page-size="pageSize"
      :page-sizes="[10, 20, 50, 100]"
      @current-change="handlePageChange"
      @size-change="handleSizeChange"
      class="user-pagination"
    ></el-pagination>
  </div>
</template>

<script>
export default {
  data() {
    return {
      users: [],
      total: 0,
      pageSize: 10,
      currentPage: 1,
      searchName: '',
      roleId: '',
      roleIdMap: ['学员', '教练', '管理员'],
      dialogVisible: false,
      currentUser: {}
    };
  },
  mounted() {
    this.fetchUsers();
  },
  methods: {
    async fetchUsers() {
      this.$request.get('/users/search', {
        params: {
          name: this.searchName,
          roleId: this.roleId,
          page: this.currentPage,
          size: this.pageSize,
        }
      }).then(res => {
        this.users = res.data.records;
        this.total = res.data.total;
        this.currentPage = res.data.page;
      }).catch(error => {
        console.error("学员数据请求失败:", error);
      });
    },
    handlePageChange(page) {
      this.currentPage = page;
      this.fetchUsers();
    },
    handleSizeChange(size) {
      this.pageSize = size;
      this.fetchUsers();
    },
    showDetail(user) {
      this.currentUser = user;
      this.dialogVisible = true;
    }
  }
};
</script>

<style scoped>
/* 保留之前的样式 */
.detail-dialog {
  border-radius: 12px;
  overflow: hidden;
}

.detail-dialog .el-dialog__header {
  background-color: #f5f7fa;
  padding: 16px 20px;
}

.detail-dialog .el-dialog__title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.detail-form {
  padding: 20px;
}

.detail-form .el-form-item {
  margin-bottom: 16px;
}

.detail-form .el-form-item__label {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
}

.detail-value {
  font-size: 14px;
  color: #303133;
}

.dialog-footer {
  text-align: right;
  padding: 10px 20px 20px;
}

.dialog-footer .el-button {
  min-width: 100px;
}

.user-manage-container {
  padding: 2rem;
  background-color: #f9f9f9;
  min-height: 100vh;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.search-box {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.search-input,
.search-select {
  flex: 1;
  min-width: 200px;
  max-width: 300px;
}

.search-button {
  min-width: 120px;
  transition: all 0.3s ease;
}

.search-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.table-container {
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.user-table {
  transition: all 0.3s ease;
}

.user-table thead th {
  background-color: #f5f7fa;
  color: #303133;
  font-weight: 600;
}

.user-table tbody td {
  transition: background-color 0.3s ease;
}

.user-table tbody tr:hover td {
  background-color: #fafafa;
}

.user-pagination {
  margin-top: 1.5rem;
  text-align: right;
}

.el-pagination .el-pager li.active {
  background-color: #409EFF;
  color: white;
}
</style>