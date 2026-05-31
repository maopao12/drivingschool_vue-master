<template>
  <div>
    <!-- 报名单信息表格 -->
    <el-table :data="registrations" border style="width: 100%; box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);">
      <el-table-column prop="registrationId" label="报名ID" width="120"></el-table-column>
      <el-table-column label="用户名" width="120">
        <template slot-scope="{ row }">
          <!-- 动态展示用户名 -->
          <span v-if="row.username">{{ row.username }}</span>
          <span v-else>加载中...</span>
        </template>
      </el-table-column>
      <el-table-column prop="registrationType" label="报名类型" width="120"></el-table-column>
      <el-table-column prop="preferredTime" label="首选时间" width="150"></el-table-column>
      <el-table-column prop="notes" label="备注" width="180"></el-table-column>
      <el-table-column prop="registrationDate" label="报名日期" width="150"></el-table-column>

      <el-table-column prop="status" label="报名材料" width="120">
        <template slot-scope="{ row }">
          <!-- 添加按钮悬停效果 -->
          <el-button size="small" type="success" @click="handleViewMaterials(row)" 
            style="transition: all 0.3s; border-radius: 4px;">
            查看材料
          </el-button>
        </template>
      </el-table-column>

      <el-table-column prop="payMents" label="支付状态" width="120">
        <template slot-scope="{ row }">
          <!-- 添加按钮悬停效果 -->
          <el-button size="small" type="success" @click="pay(row.userId)" 
            style="transition: all 0.3s; border-radius: 4px;">
            查看支付
          </el-button>
        </template>
      </el-table-column>

      <el-table-column prop="status" label="状态" width="150">
        <template slot-scope="{ row }">
          <div style="margin-bottom: 5px;">{{ statusLabel(row.status) }}</div>
          <!-- 添加选择器样式 -->
          <el-select v-model="row.status" placeholder="选择状态" 
            style="width: 100%; border-radius: 4px;">
            <el-option label="待审核" value="1"></el-option>
            <el-option label="通过" value="2"></el-option>
            <el-option label="退回" value="3"></el-option>
          </el-select>
        </template>
      </el-table-column>
      <el-table-column prop="reasonForReturn" label="退回原因" width="180"></el-table-column>
      <el-table-column label="操作" width="120">
        <template slot-scope="{ $index }">
          <!-- 添加按钮悬停效果 -->
          <el-button @click="handleSubmit($index)" size="small" type="success" 
            style="transition: all 0.3s; border-radius: 4px;">
            保存
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 弹窗展示报名材料 -->
    <el-dialog title="报名材料详情" :visible.sync="dialogVisible" width="60%">
      <div v-if="dialogImages" class="materials-grid">
        <!-- 左上 -->
        <div class="material-item">
          <p><strong>身份证正面：</strong></p>
          <img :src="dialogImages.idCardFront" alt="身份证正面" class="material-img" />
        </div>
      
        <!-- 右上 -->
        <div class="material-item">
          <p><strong>身份证背面：</strong></p>
          <img :src="dialogImages.idCardBack" alt="身份证背面" class="material-img" />
        </div>
      
        <!-- 左下 -->
        <div class="material-item">
          <p><strong>证件照：</strong></p>
          <img :src="dialogImages.photo" alt="证件照" class="material-img" />
        </div>
      
        <!-- 右下 -->
        <div class="material-item">
          <p><strong>体检表照片：</strong></p>
          <img :src="dialogImages.idPhysicalUrl" alt="体检表照片" class="material-img" />
        </div>
      </div>
    
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
    
    <!-- 退回原因输入弹窗 -->
    <el-dialog
      title="退回原因"
      :visible.sync="showReturnReasonDialog"
      width="30%"
    >
      <el-form>
        <el-form-item label="退回原因">
          <el-input
            v-model="returnReason"
            type="textarea"
            placeholder="请输入退回原因"
          ></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="showReturnReasonDialog = false">取消</el-button>
        <el-button type="primary" @click="submitReturnReason">确定</el-button>
      </span>
    </el-dialog>

    <!-- 分页 -->
    <el-pagination
      layout="prev, pager, next"
      :total="total"
      :page-size="pageSize"
      @current-change="handlePageChange"
      style="margin-top: 20px; text-align: center"
    ></el-pagination>
    <!-- 支付信息弹窗 -->
    <el-dialog
      title="支付信息详情"
      :visible.sync="paymentDialogVisible"
      width="60%"
      custom-class="payment-dialog"
      :before-close="handlePaymentDialogClose"
    >
      <transition name="fade">
        <div v-if="hasPaymentData" class="payment-content">
          <el-form :model="payData" label-width="150px" class="payment-form">
            <el-form-item label="支付ID">
              <span class="form-value">{{ payData.paymentId }}</span>
            </el-form-item>
            <el-form-item label="报名ID">
              <span class="form-value">{{ payData.registrationId }}</span>
            </el-form-item>
            <el-form-item label="支付状态">
              <!-- 动态绑定样式类 -->
              <span 
                class="form-value payment-status"
                :class="{
                  'unpaid': payData.paymentStatusLabel === '未支付',
                  'paid': payData.paymentStatusLabel === '已支付',
                  'refunding': payData.paymentStatusLabel === '退款中',
                  'refunded': payData.paymentStatusLabel === '已退款'
                }"
              >
                {{ payData.paymentStatusLabel }}
              </span>
            </el-form-item>
            <el-form-item label="支付方式">
              <span class="form-value">{{ payData.paymentMethodLabel }}</span>
            </el-form-item>
            <el-form-item label="支付金额">
              <span class="form-value">{{ payData.amountPaid }}</span>
            </el-form-item>
            <!-- <el-form-item label="支付日期">
              <span class="form-value">{{ payData.paymentDate || '无' }}</span>
            </el-form-item> -->
          </el-form>
        </div>
        <div v-else class="no-payment-message"><h2>该学员暂未支付</h2></div>
      </transition>
      <span slot="footer" class="dialog-footer">
        <el-button @click="paymentDialogVisible = false" class="close-btn">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
        username: '', // 用户名
        payData: {
          paymentId: '',
          registrationId: '',
          paymentStatusLabel: '',
          paymentMethodLabel: '',
          amountPaid: '',
          paymentDate: ''
        },      
        paymentDialogVisible: false, // 控制支付信息弹窗显示
        dialogVisible: false, // 控制弹窗显示
        dialogImages: null, // 存储弹窗中的图片数据

        status:'',
        registrations: [], // 当前页的报名单数据
        total: 0, // 总记录数
        pageSize: 10, // 每页显示数量
        currentPage: 1 ,// 当前页码
        showReturnReasonDialog: false, // 控制退回原因弹窗显示
        returnReason: '', // 存储退回原因
        currentSubmitIndex: null // 存储当前提交的索引
    };
  },
  computed: {
    hasPaymentData() {
      // 检查 payData 中是否有有效数据
      return Object.values(this.payData).some(value => value !== '');
    }
  },
  mounted() {
    this.fetchRegistrations(); // 页面加载时获取第一页数据
    // 修正此处调用错误
    // this.statusLabel(status); 原代码错误，修改为以下
    // this.statusLabel 方法通常用于模板渲染，这里不需要调用
  },
  methods: {
    async handleViewMaterials(row) {
      try {
        const response = await this.$request.get(`/registrations/getAll/${row.userId}`);

        console.log('获取报名材料成功:', response.data.materials);
        if (response.code === 200) {
          this.dialogImages = {
            idCardFront: response.data.materials.idCardFront,
            idCardBack: response.data.materials.idCardBack,
            photo: response.data.materials.photo,
            idPhysicalUrl: response.data.materials.idPhysicalUrl
          };
          this.dialogVisible = true; // 显示弹窗
        } else {
          this.$message.error('获取报名材料失败');
        }
      } catch (error) {
        console.error('请求报名材料失败:', error);
        this.$message.error('网络错误，获取资料失败');
      }
    },
    async fetchRegistrations() {
      this.$request.get('/registrations/list', {
        params: {
          page: this.currentPage,
          size: this.pageSize,
        }
      }).then(res => {
        console.log(res)
        this.registrations = res.data.records;
        this.total = res.data.total;
        this.currentPage = res.data.current;
        // 在获取报名数据后，为每条记录获取用户名
        this.registrations.forEach(registration => {
          this.handleUser(registration.userId);
        });
      }).catch(error => {
        console.error("(管理员)报名单请求失败:", error);
      });
    },
    pay(userId) {
      // 先重置 payData
      this.payData = {
        paymentId: '',
        registrationId: '',
        paymentStatusLabel: '',
        paymentMethodLabel: '',
        amountPaid: '',
        paymentDate: ''
      };
      this.$request.get(`/payments/user/${userId}`)
        .then(res => {
          if (res.code === 200 && res.data.length > 0) {
            this.payData = res.data[0];
            console.log("支付数据:", this.payData);
          }
          // 请求完成后再显示弹窗
          this.paymentDialogVisible = true;
        })
        .catch(error => {
          console.error("用户支付单数据请求失败:", error);
          this.paymentDialogVisible = true;
        }); 
    },    
    handlePageChange(page) {
      this.currentPage = page;
      this.fetchRegistrations(); // 翻页时重新获取数据
    },
    handleSubmit(index) {
      this.currentSubmitIndex = index;
      const updatedRegistration = this.registrations[index];
      if (updatedRegistration.status === '3') { // 如果选择退回
        this.currentSubmitIndex = index;
        this.showReturnReasonDialog = true; // 显示退回原因弹窗
      } else {
        this.submitRegistration(index); // 非退回状态直接提交
      }
      // console.log(`提交第 ${index + 1} 条报名单处理结果:`, updatedRegistration);
      // this.$request.post(`/audit/admin/materials/${updatedRegistration.registrationId}?status=${updatedRegistration.status}&reasonForReturn=${updatedRegistration.reasonForReturn}`).then(res => {
      //   if (res.code === 200) {
      //       this.$message.success('提交成功');
      //   } else {
      //       this.$message.error('提交失败，请重试');
      //   }
      //   });           
    },
    handleUser(userId) {
      const targetRegistration = this.registrations.find(reg => reg.userId === userId);
      if (targetRegistration) {
        this.$request.get(`/users/${userId}`)
          .then(res => {
            if (res.code === 200) {
              // 使用 this.$set 确保响应式更新
              this.$set(targetRegistration, 'username', res.data.username);
              console.log("对应用户:", targetRegistration.username);
            }
          })
          .catch(error => {
            console.error("对应用户查询失败:", error);
          }); 
      }
    },  
    submitReturnReason() {
      // if (this.returnReason.trim()) {
      //   const updatedRegistration = this.registrations[index];
      //   updatedRegistration.reasonForReturn = this.returnReason;
      //   this.submitRegistration();
      //   this.showReturnReasonDialog = false;
      //   this.returnReason = '';
      // } else {
      //   this.$message.warning('请输入退回原因');
      // }
      // 
      // index = this.currentSubmitIndex;
      const updatedRegistration = this.registrations[this.currentSubmitIndex];
      updatedRegistration.reasonForReturn = this.returnReason;
      this.showReturnReasonDialog = false;
      this.returnReason = '';
      // console.log(`提交第 ${index + 1} 条报名单处理结果:`, updatedRegistration);
      this.$request.post(`/audit/admin/materials/${updatedRegistration.registrationId}?status=${updatedRegistration.status}&reasonForReturn=${encodeURIComponent(updatedRegistration.reasonForReturn || '')}`).then(res => {
        if (res.code === 200) {
          this.$message.success('提交成功');
        } else {
          this.$message.error('提交失败，请重试');
        }
      }).catch(error => {
        console.error('提交失败:', error);
        this.$message.error('网络错误，提交失败');
      });
    },
    submitRegistration(index) {
      // const index = this.currentSubmitIndex;
      const updatedRegistration = this.registrations[index];
      updatedRegistration.reasonForReturn = "无";
      // console.log(`提交第 ${index + 1} 条报名单处理结果:`, updatedRegistration);
      this.$request.post(`/audit/admin/materials/${updatedRegistration.registrationId}?status=${updatedRegistration.status}&reasonForReturn=${encodeURIComponent(updatedRegistration.reasonForReturn || '')}`).then(res => {
        if (res.code === 200) {
          this.$message.success('提交成功');
        } else {
          this.$message.error('提交失败，请重试');
        }
      }).catch(error => {
        console.error('提交失败:', error);
        this.$message.error('网络错误，提交失败');
      });
    },
    statusLabel(status) {
      const labels = {
        '0': '未提交',
        '1': '待审核',
        '2': '通过',
        '3': '退回'
      };
      return labels[status] || '未知状态';
    }    
  }
};
</script>

<style scoped>
.el-table {
  margin-top: 20px;
}
.el-pagination {
  margin-top: 20px;
  text-align: center;
}
.materials-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr); /* 两列 */
  grid-template-rows: auto auto; /* 自适应行高 */
  gap: 20px; /* 图片之间的间距 */
}

.material-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.material-img {
  max-width: 100%;
  max-height: 180px;
  object-fit: contain;
  margin-top: 5px;
}
.payment-dialog {
  border-radius: 8px;
  overflow: hidden;
}

.payment-dialog .el-dialog__header {
  background-color: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
  padding: 15px 20px;
}

.payment-dialog .el-dialog__title {
  color: #303133;
  font-size: 18px;
  font-weight: 500;
}

.payment-form {
  padding: 20px;
}

.el-form-item {
  margin-bottom: 15px;
}

.form-value {
  color: #606266;
  font-size: 14px;
}

.close-btn {
  transition: all 0.3s;
}

.close-btn:hover {
  transform: translateY(-1px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}
.no-payment-message {
  text-align: center;
  color: #606266;
  font-size: 16px;
  padding: 20px;
}
.payment-status {
  font-weight: 500;
}

.unpaid {
  color: #ff4d4f; /* 红色，表示未支付 */
}

.paid {
  color: #52c41a; /* 绿色，表示已支付 */
}

.refunding {
  color: #faad14; /* 橙色，表示退款中 */
}

.refunded {
  color: #1890ff; /* 蓝色，表示已退款 */
}
</style>