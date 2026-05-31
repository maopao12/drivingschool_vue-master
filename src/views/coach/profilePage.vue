<template>
  <div class="profile-container">
    <el-form 
      ref="formRef"
      :model="form"
      label-width="120px"
      label-position="right"
      :rules="rules"
    >
      <el-row :gutter="30">
        <!-- 左列 -->
        <el-col :span="12">
          <el-form-item label="头像">
            <el-upload
              class="avatar-uploader"
              action="http://localhost:3000/upload"
              :show-file-list="false"
              :on-success="onUploadSuccess"
              :on-error="onUploadError"
              name="file"
            >
              <el-avatar 
                :size="120" 
                :src="form.avatarUrl"
                class="avatar-container"
              >
                {{ form.name || '教' }}
              </el-avatar>
            </el-upload>
          </el-form-item>

          <el-form-item label="教练ID" prop="instructorId">
            <el-input 
              v-model="form.instructorId" 
              placeholder="请输入教练编号"
              clearable
              disabled
            />
          </el-form-item>
          
          <el-form-item label="姓名" prop="name">
            <el-input 
              v-model="form.name" 
              placeholder="请输入真实姓名"
              maxlength="10"
              disabled
            />
          </el-form-item>

          <el-form-item label="性别" prop="gender">
            <el-select 
              v-model="form.gender" 
              placeholder="请选择性别"
              style="width: 100%"
              disabled
            >
              <el-option label="男" value="male" />
              <el-option label="女" value="female" />
            </el-select>
          </el-form-item>

          <el-form-item label="手机号" prop="phoneNumber">
            <el-input 
              v-model="form.phoneNumber" 
              placeholder="请输入11位手机号"
              maxlength="11"
              disabled
            />
          </el-form-item>
        </el-col>

        <!-- 右列 -->
        <el-col :span="12">
          <el-form-item label="邮箱" prop="email">
            <el-input 
              v-model="form.email" 
              placeholder="请输入邮箱"
              type="email"
              disabled
            />
          </el-form-item>

            <el-form-item label="教龄">
              <template>
                <el-tag type="success">
                  {{ moment(form.createdAt).fromNow(true) }}
                </el-tag>
              </template>
            </el-form-item>

            <el-form-item label="教授类型" prop="licenseType">
              <el-input 
                v-model="form.licenseType" 
                :disabled="this.form.licenseType!=null"
              />
            </el-form-item>

          <el-form-item label="教学风格" prop="teachingStyle">
            <el-input
              v-model="form.teachingStyle"
              type="textarea"
              :rows="3"
              placeholder="请输入您的教学方法说明"
            />
          </el-form-item>

          <el-form-item label="可用时间" prop="availableTimes">
            <el-input
              v-model="form.availableTimes"
              placeholder="例：周一至周五 9:00-18:00"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 时间展示 -->
      <div class="time-info">
        <span>创建时间：{{ form.createdAt || '--' }}</span>
        <span style="margin-left: 20px">更新时间：{{ form.updatedAt || '--' }}</span>
      </div>

      <div class="form-footer">
        <el-button type="primary" @click="handleSubmit">保存信息</el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import moment from 'moment'
import 'moment/dist/locale/zh-cn'; 
export default {
  data() {
    return {
      type: 'add',
      form: {
        avatarUrl: '', // 新增头像字段
        instructorId: '',
        name: '',
        gender: '',
        phoneNumber: '',
        email: '',
        teachingStyle: '',
        availableTimes: '',
        createdAt: null,
        updatedAt: null,
        licenseType: null
      },
      rules: {
        instructorId: [
          { required: true, message: '教练ID不能为空', trigger: 'blur' }
        ],
      }
    }
  },
  created() {
    moment.locale('zh-cn'); 
    this.setdata()
  },
  methods: {
    moment: moment,
    handleSubmit() {
      this.$refs.formRef.validate(valid => {
        if (valid) {

          // 格式化时间
          //this.form.createdAt = this.formatDate(this.form.createdAt)
          //this.form.updatedAt = this.formatDate(this.form.updatedAt)
          this.form.updatedAt = moment().format('YYYY-MM-DDTHH:mm:ss')

          if(this.type === 'add') {
            this.$request.post('/instructors/add', this.form).then(res => {
              if (res.code === 200) {
                this.$message.success('信息保存成功')
              } else {
                this.$message.error(res.message || '保存失败')
              }
            }).catch(
              err=>{
                console.log(err)
                this.$message.error('网络错误，请稍后重试')
          }) 
          }else{
              this.$request.post('/instructors/update', this.form).then(res => {
                console.log(res)
                if (res.code === 200) {
                  this.$message.success('信息保存成功')
                } else {
                  this.$message.error(res.message || '保存失败')
                }
              }).catch(err=>{
                console.log(err)
                this.$message.error('网络错误，请稍后重试')
              })
            }
          // 这里调用提交接口
          console.log('提交数据：', this.form)
        } else {
          this.$message.error('请完善表单信息')
          return false
        }
      })
    },
    formatDate(date) {
      return date? moment(date).format('YYYY-MM-DD HH:mm:ss') : '--'
    },
    setdata() {
      this.form = {
        instructorId: localStorage.getItem('userId') || '',
        name: (localStorage.getItem('name') || '').replace(/"/g, ''),
        gender: localStorage.getItem('gender') || '',
        phoneNumber: localStorage.getItem('phoneNumber') || '',
        email: localStorage.getItem('email') || '',
      }
      this.$request.get('/instructors/'+this.form.instructorId).then(res => {
        console.log(res)
        if (res.code === 200) {
          // 使用解构赋值确保响应式更新
          this.form = {
            ...this.form, // 保留已初始化的值
            avatarUrl: res.data.avatarUrl || '', // 新增头像字段
            teachingStyle: res.data.teachingStyle || '',
            availableTimes: res.data.availableTimes || '',
            createdAt: res.data.createdAt || null,
            updatedAt: res.data.updatedAt || null,
            licenseType: res.data.licenseType || ''
          }
          this.type = 'update'
          console.log(res.data+'成功')
        } else {
          this.form.licenseType=null
          console.log(this.form.licenseType)
          console.log(this.form.licenseType!==null)
          this.$message.error(res.message || '还未有您的教练简历信息,请尽快上传')
        }
      })
    },
    // 新增上传处理方法
    onUploadSuccess(res) {
      if (res.code === 200) {
        this.form.avatarUrl = res.data
        this.$message.success('头像更新成功')
        // 自动更新到教练信息
        this.$request.post('/instructors/update', this.form)
      }
    },
    onUploadError() {
      this.$message.error('头像上传失败，请重试')
    },
  }
}
</script>

<style scoped>
.profile-container {
  padding: 20px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
}

.time-info {
  margin: 20px 0;
  padding: 10px 0;
  border-top: 1px solid #ebeef5;
  color: #909399;
  font-size: 13px;
}

.form-footer {
  text-align: center;
  margin-top: 30px;
}
</style>