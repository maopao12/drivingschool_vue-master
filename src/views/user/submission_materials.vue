<template>
  <div class="submission-materials">
    <!-- 根据 registrationId 是否存在进行条件渲染 -->
    <div v-if="registrationId" class="content">
      <el-card class="form-card animated fadeIn">
        <h2 class="title">报名材料提交</h2>
        <el-form :model="formData" :rules="rules" ref="formData" label-width="120px" class="material-form">
          <!-- 报名材料ID -->
          <el-form-item label="报名材料ID" prop="materialId">
            <el-input v-model="formData.materialId" disabled class="input-field"></el-input>
          </el-form-item>
          
          <!-- 报名登记ID -->
          <el-form-item label="报名登记ID" prop="registrationId">
            <el-input v-model="formData.registrationId" disabled class="input-field"></el-input>
          </el-form-item>
  
          <div class="image-upload-container">
            <!-- 身份证正面 -->
            <el-form-item label="身份证正面" prop="idCardFront" class="upload-item">
              <el-upload
                class="upload-demo"
                action="http://localhost:3000/upload"
                :on-success="handleFrontSuccess"
                :before-upload="beforeUpload"
                :disabled="isSubmitted"
                :limit="1"
              >
                <el-button type="primary" :disabled="isSubmitted" class="upload-btn">上传身份证正面照片</el-button>
                <template #tip>
                  <div class="el-upload__tip">只能上传jpg/png文件，且不超过2MB</div>
                </template>
              </el-upload>
              <img :src="formData.idCardFront" alt="身份证正面照" class="preview-image">
            </el-form-item>
  
            <!-- 身份证背面 -->
            <el-form-item label="身份证背面" prop="idCardBack" class="upload-item">
              <el-upload
                class="upload-demo"
                action="http://localhost:3000/upload"
                :on-success="handleBackSuccess"
                :before-upload="beforeUpload"
                :disabled="isSubmitted"
                :limit="1"
              >
                <el-button type="primary" :disabled="isSubmitted" class="upload-btn">上传身份证背面照片</el-button>
                <template #tip>
                  <div class="el-upload__tip">只能上传jpg/png文件，且不超过2MB</div>
                </template>
              </el-upload>
              <img :src="formData.idCardBack" alt="身份证背面照" class="preview-image">
            </el-form-item>
  
            <!-- 证件照 -->
            <el-form-item label="证件照" prop="photo" class="upload-item">
              <el-upload
                class="upload-demo"
                action="http://localhost:3000/upload"
                :on-success="handlePhotoSuccess"
                :before-upload="beforeUpload"
                :disabled="isSubmitted"
                :limit="1"
              >
                <el-button type="primary" :disabled="isSubmitted" class="upload-btn">上传证件照</el-button>
                <template #tip>
                  <div class="el-upload__tip">只能上传jpg/png文件，且不超过2MB</div>
                </template>
              </el-upload>
              <img :src="formData.photo" alt="证件照" class="preview-image">
            </el-form-item>
  
            <!-- 体检表照片 -->
            <el-form-item label="体检表照片" prop="idPhysicalUrl" class="upload-item">
              <el-upload
                class="upload-demo"
                action="http://localhost:3000/upload"
                :on-success="handlePhySuccess"
                :before-upload="beforeUpload"
                :disabled="isSubmitted"
                :limit="1"
              >
                <el-button type="primary" :disabled="isSubmitted" class="upload-btn">上传体检表照片</el-button>
                <template #tip>
                  <div class="el-upload__tip">只能上传jpg/png文件，且不超过2MB</div>
                </template>
              </el-upload>
              <img :src="formData.idPhysicalUrl" alt="体检表照片" class="preview-image">
            </el-form-item>
          </div>
  
          <!-- 当前状态 -->
          <el-form-item label="当前状态" class="status-item">
            <el-tag :type="statusType" class="status-tag">{{ statusText }}</el-tag>
          </el-form-item>        
  
          <!-- 操作按钮 -->
          <el-form-item v-if="!isSubmitted" class="button-group">
            <el-button type="primary" @click="saveDraft" class="action-btn">保存信息</el-button>
            <el-button type="primary" @click="submitForm" class="action-btn">提交报名</el-button>
            <el-button @click="resetForm" class="action-btn">重置</el-button>
          </el-form-item>        
        </el-form>
      </el-card>
    </div>
    <div v-else class="reminder">
      <el-alert
        title="请先提交报名单"
        type="warning"
        show-icon
      >
      </el-alert>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SubmissionMaterials',
  data() {
    return {
      isSubmitted: false,
      registrationId: localStorage.getItem('registrationId'), // 获取 registrationId
      formData: {
        materialId: '',
        registrationId: localStorage.getItem('registrationId'), 
        idCardFront: '',
        idCardBack: '',
        photo: '',
        submissionStatus: 0,
        submitted_at: '',
        idPhysicalUrl:''
      },
      rules: {
        idCardFront: [
          { required: true, message: '请上传身份证正面照片', trigger: 'change' }
        ],
        idCardBack: [
          { required: true, message: '请上传身份证背面照片', trigger: 'change' }
        ],
        photo: [
          { required: true, message: '请上传证件照', trigger: 'change' }
        ],
        idPhysicalUrl: [
          { required: true, message: '请上传体检表照片', trigger: 'change' }
        ]        
      }
    }
  },
  mounted() {
    this.fetchUsers(); // 页面加载时获取报名表数据
  },  
  computed: {
    statusType() {
      const typeMap = {
        0: 'info',
        1: 'warning',
        2: 'success',
        3: 'danger'
      }
      return typeMap[this.formData.submissionStatus]
    },
    statusText() {
      const textMap = {
        0: '未提交',
        1: '待审核',
        2: '已通过',
        3: '已退回'
      }
      return textMap[this.formData.submissionStatus]
    }    
  },
  methods: {
    async fetchUsers() {      
      this.$request.get(`/registrations/getAll/${localStorage.getItem('userId')}`)
        .then(res => {
          if(res.data.materials.materialId != null){
            // localStorage.setItem("materialId",`${res.data.registrationId}`)
            this.formData = res.data.materials;
            localStorage.setItem("materialId",this.formData.materialId)
            this.formData.registrationId = res.data.registration.registrationId;
            console.log("test",this.formData)
          }
          if  (res.data.materials.submissionStatus === 1 || res.data.materials.submissionStatus === 2) {
            this.isSubmitted = true;
          }
        })
        .catch(error => {
          console.error("报名材料数据请求失败:", error);
        });
    },      
    beforeUpload(file) {
      const isJPGOrPNG = file.type === 'image/jpeg' || file.type === 'image/png'
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isJPGOrPNG) {
        this.$message.error('上传图片只能是 JPG 或 PNG 格式!')
      }
      if (!isLt2M) {
        this.$message.error('上传图片大小不能超过 2MB!')
      }
      return isJPGOrPNG && isLt2M
    },
    handleFrontSuccess(response) {
      console.log(response)
      this.formData.idCardFront = response.data
      this.$message.success('身份证正面上传成功')
    },
    handleBackSuccess(response) {
      this.formData.idCardBack = response.data
      this.$message.success('身份证背面上传成功')
    },
    handlePhotoSuccess(response) {
      this.formData.photo = response.data
      this.$message.success('证件照上传成功')
    },
    handlePhySuccess(response) {
      this.formData.idPhysicalUrl = response.data
      this.$message.success('证件照上传成功')
    },    
    /**
     * 保存表单数据
     * 这样做可以在用户离开页面后返回时恢复之前填写的信息
     */
    saveDraft() {
      this.$refs.formData.validate(async (valid) => {
        if (valid) {
          try {
            console.log('报名材料信息:', this.formData);

            let response 
            console.log("test",this.formData.materialId)
            // 发送请求（统一使用 async/await）
            if(this.formData.materialId == ''){
              response = await this.$request.post(
                `/submission-materials/save`,
                this.formData
              );
            } else {
              response = await this.$request.put(
                `/submission-materials/update`,
                this.formData
              );   
            }
         
            console.log(response)
            // 处理业务逻辑状态码
            if (response.code === 200) {
              this.$message.success('报名材料保存成功');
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
      if(localStorage.getItem('materialId')!=null){
      this.$request.post(`/submission-materials/submit`, this.formData)
        .then(res => {
          if (res.code === 200) {
            this.$message.success('提交成功');
            this.isSubmitted = true;
          } else {
            this.$message.error('提交失败，请重试');
          }
        });   
      } else {
        this.$message.error('请先保存信息');
      }
   
    },
    resetForm() {
      this.$refs.formData.resetFields()
      this.formData.status = 0
    },
  },
}
</script>

<style scoped>
.submission-materials {
  padding: 40px;
  display: flex;
  justify-content: center;
  background-color: #f5f7fa;
}

.form-card {
  max-width: 800px;
  width: 100%;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.title {
  color: #409eff;
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 40px;
}

.material-form {
  width: 100%;
}

.input-field {
  border-radius: 6px;
}

.image-upload-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.upload-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.preview-image {
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  width: 200px;
  height: 150px;
}

.preview-image:hover {
  transform: scale(1.05);
}

.status-item {
  display: flex;
  align-items: center;
}

.status-tag {
  font-size: 14px;
  padding: 6px 12px;
  border-radius: 4px;
}

.button-group {
  display: flex;
  gap: 15px;
  margin-top: 20px;
}

.action-btn {
  border-radius: 6px;
  transition: all 0.3s ease;
}

.action-btn:hover {
  transform: translateY(-2px);
}

.animated {
  animation-duration: 0.5s;
  animation-fill-mode: both;
}

.fadeIn {
  animation-name: fadeIn;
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
.reminder {
  max-width: 800px;
  width: 100%;
}
</style>