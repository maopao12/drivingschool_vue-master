<template>
  <!-- 判断 form 中是否有数据 -->
  <div v-if="Object.keys(form).some(key => form[key] !== '' && form[key] !== null && form[key] !== undefined)">
    <div class="profile-container">
      <div class="profile-header">
        <!-- <el-form-item label="头像">
          <el-avatar 
            :size="150" 
            :src="form.avatarUrl"
            class="avatar-container"
          >
            {{ form.name || '教' }}
          </el-avatar>
        </el-form-item> -->
        <div class="coach-info">
          <h2>{{ form.name }}</h2>
          <el-tag type="info">{{ form.gender === '男' ? '男' : '女' }}</el-tag>
          <el-tag type="success">{{ moment(form.createdAt).fromNow(true) }}教龄</el-tag>
        </div>
      </div>
      <el-form 
        ref="formRef"
        :model="form"
        label-width="120px"
        label-position="right"
        :rules="rules"
      >
        <el-form-item label="教练照片">
          <el-avatar 
            :size="150" 
            :src="form.avatarUrl"
            class="avatar-container"
          >
            {{ form.name || '教' }}
          </el-avatar>
        </el-form-item>
        <el-row :gutter="30">
          <!-- 左列 -->
          <el-col :span="12">
            <el-form-item label="教练ID" prop="instructorId">
              <el-input 
                v-model="form.instructorId" 
                placeholder="请输入教练编号"
                clearable
                disabled
              />
            </el-form-item>
            
            <el-form-item label="手机号" prop="phoneNumber">
              <el-input 
                v-model="form.phoneNumber" 
                placeholder="请输入11位手机号"
                maxlength="11"
                disabled
              />
            </el-form-item>

            <el-form-item label="教授类型" prop="licenseType">
              <el-input 
                v-model="form.licenseType" 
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
  
            <el-form-item label="教学风格" prop="teachingStyle">
              <el-input 
                v-model="form.teachingStyle"
                type="textarea"
                :disabled="true"
                :rows="3"
                placeholder="请输入您的教学方法说明"
              />
            </el-form-item>
  
            <el-form-item label="可用时间" prop="availableTimes">
              <el-input
                v-model="form.availableTimes"
                :disabled="true"
                placeholder="例：周一至周五 9:00-18:00"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </div>
  <!-- form 无有效数据时显示提示信息 -->
  <div v-else class="no-coach-tip">
    <!-- <el-alert
      title="你暂未选择教练"
      type="info"
      show-icon
    /> -->
    <h1>你暂未选择教练</h1>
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
        updatedAt: null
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
      // console.log("114514"+localStorage.getItem('registrationId'))
      if(localStorage.getItem('registrationId') != null){
        this.$request.get('/student_instructor_assignments/user_instructor',
          {params: {registrationId: localStorage.getItem('registrationId')}}
        ).then(res => {
          console.log(res)
          if(res.code === 200) {
            this.form = res.data
          } else if (res.code === 400) {
            this.$message.error('该学员暂未选择教练')
          } else {
            this.$message.error(res.msg || '获取教练信息失败')
          } 
        })
      } else {
        this.form = {}
      }

    },
  }
}
</script>

<style scoped>
.profile-container {
  padding: 30px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  margin: 20px;
}

.profile-header {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
  gap: 30px;
}

.avatar-container {
  border: 3px solid #409EFF;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.coach-info h2 {
  font-size: 24px;
  color: #303133;
  margin: 0 0 10px 0;
}

.coach-info .el-tag {
  margin-right: 10px;
  font-size: 14px;
}

.no-coach-tip {
  text-align: center;
  margin-top: 40px;
  padding: 0 20px;
}

.el-alert {
  display: inline-block;
}
</style>