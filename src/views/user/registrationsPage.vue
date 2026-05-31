<template>
  <div class="registration-page">
    <el-card class="form-card">
      <h2>驾考报名单（先保存，再提交）</h2>
      <el-form :model="formData" :rules="rules" ref="formData" label-width="120px">
      
        <el-form-item label="用户ID" prop="userId">
          <el-input v-model="formData.userId" :disabled="true"></el-input>
        </el-form-item>
      
        <el-form-item label="驾照类型" prop="registrationType">
          <el-select v-model="formData.registrationType" placeholder="请选择驾照类型" :disabled="isSubmitted">
            <el-option label="A1驾照" value="A1"></el-option>
            <el-option label="A2驾照" value="A2"></el-option>   
            <el-option label="B1驾照" value="B1"></el-option>
            <el-option label="B2驾照" value="B2"></el-option>                     
            <el-option label="C1驾照" value="C1"></el-option>
            <el-option label="C2驾照" value="C2"></el-option>
            <el-option label="D驾照" value="D"></el-option>                     
            <el-option label="E驾照" value="E"></el-option>
            <el-option label="F驾照" value="F"></el-option>
          </el-select>
        </el-form-item>
      
        <el-form-item label="首选时段" prop="preferredTime">
          <el-radio-group v-model="formData.preferredTime" :disabled="isSubmitted">
            <el-radio label="上午">上午（8:00-12:00）</el-radio>
            <el-radio label="下午">下午（14:00-18:00）</el-radio>
            <el-radio label="晚上">晚上（19:00-21:00）</el-radio>
          </el-radio-group>
        </el-form-item>
      
        <el-form-item label="报名日期" prop="registrationDate">
          <el-date-picker
            v-model="formData.registrationDate"
            type="datetime"
            placeholder="选择报名日期和时间"
            value-format="yyyy-MM-dd HH:mm:ss"
            default-time="08:00:00"
            :disabled="isSubmitted"
          ></el-date-picker>
        </el-form-item>
      
        <el-form-item label="备注信息" prop="notes">
          <el-input
            type="textarea"
            v-model="formData.notes"
            :rows="3"
            placeholder="可填写特殊需求或备注信息"
            :disabled="isSubmitted"
          ></el-input>
        </el-form-item>

        <el-form-item label="当前状态">
          <el-tag :type="statusType">{{ statusText }}</el-tag>
        </el-form-item>

        <el-form-item v-if="!isSubmitted">
          <el-button type="primary" @click="saveDraft">保存信息</el-button>
          <el-button type="primary" @click="submitForm">提交报名</el-button>
          <el-button :disabled="this.payData.paymentId != '' " @click="showPaymentDialog = true">学费支付</el-button>
          <el-button @click="showPaymentViewDialog = true">支付查看</el-button>
        </el-form-item>
        <el-form-item label="退回原因" v-if="formData.status === 3">
          <el-input
            type="textarea"
            v-model="formData.reasonForReturn"
            :rows="3"
            placeholder="退回原因"
            disabled
          ></el-input>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 学费支付弹窗 -->
    <el-dialog
      title="学费支付"
      :visible.sync="showPaymentDialog"
      width="50%"
      custom-class="payment-dialog"
      center
      :before-close="handleClosePaymentDialog"
    >
      <!-- 支付表单内容，可根据实际需求添加 -->
      <el-form label-width="120px" class="payment-form">
        <el-form-item label="支付方式" prop="paymentMethodCode">
          <el-select v-model="paymentMethodCode" placeholder="请选择支付方式" clearable>
            <el-option label="微信支付" value="1"></el-option>
            <el-option label="支付宝支付" value="2"></el-option>
            <el-option label="银行卡支付" value="3"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="支付金额" prop="amountPaid">
          <el-input-number v-model="amountPaid" :min="0" :precision="2" placeholder="请输入支付金额" controls-position="right"></el-input-number>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showPaymentDialog = false" class="btn-cancel">取消</el-button>
          <el-button type="primary" @click="pay1" class="btn-confirm">确定支付</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 支付查看弹窗 -->
    <el-dialog
      title="支付查看"
      :visible.sync="showPaymentViewDialog"
      width="50%"
      custom-class="payment-view-dialog"
      :before-close="handleClosePaymentView"
      center
    >
      <!-- 添加图标 -->
      <template #title>
        <div class="dialog-title">
          <i class="el-icon-money"></i>
          <span>支付查看</span>
        </div>
      </template>
      <div class="payment-view-content">
        <div class="payment-info-container">
          <!-- 增加圆角和阴影 -->
          <div class="payment-info-card">
            <div class="payment-info-item">
              <div class="info-label">支付ID：{{ payData.paymentId }}</div>
              <!-- <div class="info-value">{{ payData.paymentId }}</div> -->
            </div>
            <div class="payment-info-item">
              <div class="info-label">报名ID：{{ payData.registrationId }}</div>
              <!-- <div class="info-value">{{ payData.registrationId }}</div> -->
            </div>
            <div class="payment-info-item">
              <div class="info-label">支付状态：
                 <el-tag 
                  :type="getPaymentStatusType(payData.paymentStatusLabel)"
                  class="status-tag"
                  effect="light"
                  size="medium"
                >
                  {{ payData.paymentStatusLabel }}
                </el-tag>                 
              </div>
              <div class="info-value">
                <!-- <el-tag 
                  :type="getPaymentStatusType(payData.paymentStatusLabel)"
                  class="status-tag"
                  effect="light"
                  size="medium"
                >
                  {{ payData.paymentStatusLabel }}
                </el-tag> -->
              </div>
            </div>
            <div class="payment-info-item">
              <div class="info-label">支付方式：{{ payData.paymentMethodLabel }}</div>
              <!-- <div class="info-value">{{ payData.paymentMethodLabel }}</div> -->
            </div>
            <div class="payment-info-item">
              <div class="info-label">支付金额：{{ payData.amountPaid + "元" }}</div>
              <!-- <div class="info-value amount">{{ payData.amountPaid + "元" }}</div> -->
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button 
            type="primary" 
            @click="showPaymentViewDialog = false"
            class="close-btn"
            :hover="true"
          >
            关闭
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'RegistrationPage',
  data() {
    return {
      // 其他数据保持不变
      showPaymentDialog: false, // 控制学费支付弹窗显示与隐藏
      showPaymentViewDialog: false, // 控制支付查看弹窗显示与隐藏
      payData: {
        paymentId: '',
        registrationId: '',
        paymentStatusLabel: '',
        paymentMethodLabel: '',
        amountPaid: '',
        paymentDate: ''
      },
      paymentMethodCode: '',
      amountPaid: '',
      isSubmitted: false,
      formData: {
        registrationId: '',
        userId: localStorage.getItem('userId'), // 实际应从用户信息获取
        registrationType: '',
        preferredTime: '',
        registrationDate: '',
        notes: '',
        status: 0,
        reasonForReturn: '' // 添加新属性
      },
      rules: {
        registrationType: [
          { required: true, message: '请选择驾照类型', trigger: 'change' }
        ],
        preferredTime: [
          { required: true, message: '请选择首选时段', trigger: 'change' }
        ],
        registrationDate: [
          { required: true, message: '请选择报名日期', trigger: 'change' }
        ]
      }
    }
  },
  mounted() {
    this.fetchUsers(); // 页面加载时获取报名表数据
    this.pay2();
  },
  computed: {
    statusType() {
      const typeMap = {
        0: 'info',
        1: 'warning',
        2: 'success',
        3: 'danger'
      }
      return typeMap[this.formData.status]
    },
    statusText() {
      const textMap = {
        0: '未提交',
        1: '待审核',
        2: '已通过',
        3: '已退回'
      }
      return textMap[this.formData.status]
    }
  },
  methods: {
    async fetchUsers() {
      this.$request.get(`/registrations/getregistrationsUserid/${localStorage.getItem('userId')}`
      ).then(res => {
          if(res.code === 200){
            localStorage.setItem("registrationId",`${res.data.registrationId}`)
            localStorage.setItem("registrationType",`${res.data.registrationType}`)
            this.formData = res.data;
            console.log("报名单数据请求成功:", this.formData);
            // 请求支付信息
            // this.pay2();
          }
          if  (res.data.status === 1  || res.data.status === 2) {
            this.isSubmitted = true;
          }
        }).catch(error => {
          console.error("报名单数据请求失败:", error);
        });
    },
    pay1(){
      console.log('registrationId:', localStorage.getItem('registrationId'));
      if(localStorage.getItem('registrationId')!=null){
      this.$request.post(`/payments/payment/create?registrationId=${localStorage.getItem('registrationId')}`,
          {
              paymentMethodCode: this.paymentMethodCode,
              amountPaid: this.amountPaid
          },
        ).then(res => {
          // if(localStorage.getItem('registrationId'))
          if (res.code === 200) {
            this.$message.success('提交成功');
            this.showPaymentDialog = false;
            location.reload();
          } else {
            this.$message.error(res.msg);
          }
        }); 
      }else{
        this.$message.error('请先保存报名表');
      }
  
    },
    pay2(){
      this.$request.get(`/payments/user/${localStorage.getItem('userId')}`)
        .then(res => {
          console.log('支付数据请求响应:', res);
          if(res.code === 200 && res.data.length > 0){
            this.payData = res.data[0];
            
          }
          console.log('123456:', this.payData);
        })
        .catch(error => {
          console.error("用户支付单数据请求失败:", error);
        }); 
    },
    /**
     * 保存表单数据
     * 这样做可以在用户离开页面后返回时恢复之前填写的信息
     */
    saveDraft() {
      this.$refs.formData.validate(async (valid) => {
        if (valid) {
          try {
            console.log('报名表信息:', this.formData);
            // 发送请求（统一使用 async/await）
            const response = await this.$request.post(
              `/registrations/save`,
              this.formData
            );
            console.log(response)
            // 处理业务逻辑状态码
            if (response.code === 200) {
              // localStorage.setItem("registrationType",this.formData.registrationType)
              console.log("驾照类型:", localStorage.getItem("registrationType")); // 打印保存的驾照类型
              this.$message.success('报名表保存成功');
              location.reload();
            } else {
              // 显式抛出业务错误，让外层 catch 捕获
              throw new Error(response.message || '保存失败，请重试');
            }
          } catch (error) {
            this.$message.error('保存失败，请重试')
          }
        }
      })
    },
    submitForm() {
      console.log('registrationId:', localStorage.getItem('registrationId'));
      if(localStorage.getItem('registrationId')!=null){
      this.$request.post(`/registrations/submit/${localStorage.getItem('registrationId')}`
        ).then(res => {
          if (res.code === 200) {
            this.$message.success('提交成功');
            this.isSubmitted = true;
          } else {
            this.$message.error('提交失败，请重试');
          }
        }); 
      } else{
        this.$message.error('请先保存报名表');
      }
     
    },
    resetForm() {
      this.$refs.registrationForm.resetFields()
      this.formData.status = 0
    },
    getPaymentStatusType(status) {
      const statusMap = {
        '成功': 'success',
        '失败': 'danger',
        '待支付': 'warning',
        '处理中': 'info'
      };
      return statusMap[status] || 'info';
    },
    handleClosePaymentView(done) {
      done();
    }
  }
}
</script>

<style scoped>
.payment-view-dialog .el-dialog__header {
  background-color: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  padding: 20px 30px;
  text-align: center;
}

.payment-view-dialog .el-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: #212529;
}

.payment-view-dialog .el-dialog__body {
  padding: 30px;
}

.payment-view-dialog .el-dialog__footer {
  padding: 20px 30px;
  border-top: 1px solid #e9ecef;
  text-align: center;
}

.payment-view-dialog {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dialog-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
}

.payment-info-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.payment-info-item {
  display: flex;
  align-items: center;
  padding: 18px 0;
  border-bottom: 1px solid #f0f2f5;
  transition: background-color 0.3s ease;
}

.payment-info-item:last-child {
  border-bottom: none;
}

.payment-info-item:hover {
  background-color: #f8f9fa;
}

.info-label {
  width: 140px;
  font-weight: 500;
  color: #606266;
  text-align: right;
  margin-right: 24px;
  font-size: 15px;
}

.info-value {
  flex: 1;
  color: #303133;
  font-size: 15px;
}

.amount {
  color: #e64980;
  font-weight: bold;
  font-size: 17px;
}

.status-tag {
  padding: 6px 14px;
  border-radius: 18px;
  font-size: 14px;
}

.close-btn {
  transition: all 0.3s ease;
}

.close-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

.dialog-footer {
  display: flex;
  justify-content: center;
}

.close-btn {
  color: #6c757d;
  transition: all 0.3s ease;
  font-size: 14px;

  &:hover {
    color: #409eff;
    transform: translateY(-1px);
  }
}

/* 添加弹窗打开关闭动画 */
.payment-view-dialog {
  transition: all 0.3s ease;
}

.payment-view-dialog.el-dialog--center .el-dialog__body {
  text-align: left;
}

.registration-page {
  padding: 20px;
}

.form-card {
  max-width: 800px;
  margin: 0 auto;
}

h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #303133;
}

.el-radio {
  margin-right: 20px;
}
</style>