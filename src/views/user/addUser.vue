<template>
  <PageContainer title="新增用户">
    <el-form ref="userForm" :model="userForm" :rules="rules" label-width="100px" class="user-form">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="userForm.username" placeholder="请输入用户名" maxlength="20"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="真实姓名" prop="realName">
            <el-input v-model="userForm.realName" placeholder="请输入真实姓名" maxlength="20"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="密码" prop="password">
            <el-input v-model="userForm.password" type="password" placeholder="请输入密码" show-password
              maxlength="20"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input v-model="userForm.confirmPassword" type="password" placeholder="请确认密码" show-password
              maxlength="20"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="邮箱" prop="email">
            <el-input v-model="userForm.email" placeholder="请输入邮箱" maxlength="50"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="userForm.phone" placeholder="请输入手机号" maxlength="11"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="用户角色" prop="roleIds">
            <el-select v-model="userForm.roleIds" multiple placeholder="请选择角色（可多选）" style="width: 100%;">
              <!-- 遍历后端返回的角色列表，渲染选项 -->
              <el-option v-for="role in roleList" :key="role.id" :label="role.roleName" :value="role.id"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="userForm.status">
              <el-radio :label="1">正常</el-radio>
              <el-radio :label="0">禁用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item class="form-actions">
        <el-button type="primary" @click="handleSubmit">提交</el-button>
        <el-button @click="handleCancel">取消</el-button>
      </el-form-item>
    </el-form>
  </PageContainer>
</template>

<script>
import PageContainer from '@/components/PageContainer'
import { addUser, getAllRoles } from '@/api/user'
import { Message } from 'element-ui'


export default {
  components: { PageContainer },
  data() {
    // 密码验证函数
    const validatePassword = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入密码'))
      } else if (value.length < 6) {
        callback(new Error('密码长度不能少于6位'))
      } else {
        if (this.userForm.confirmPassword !== '') {
          // 触发确认密码的验证
          this.$refs.userForm.validateField('confirmPassword')
        }
        callback()
      }
    }

    // 确认密码验证函数
    const validateConfirmPassword = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入确认密码'))
      } else if (value !== this.userForm.password) {
        callback(new Error('两次输入密码不一致'))
      } else {
        callback()
      }
    }

    return {
      roleList: [],
      userForm: {
        username: '',
        realName: '',
        password: '',
        confirmPassword: '',
        email: '',
        phone: '',
        status: 1,
        roleIds: [],
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' }
        ],
        realName: [
          { required: true, message: '请输入真实姓名', trigger: 'blur' },
          { min: 2, max: 20, message: '真实姓名长度在 2 到 20 个字符', trigger: 'blur' }
        ],
        password: [
          { required: true, validator: validatePassword, trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, validator: validateConfirmPassword, trigger: 'blur' }
        ],
        email: [
          // { required: true, message: '请输入邮箱', trigger: 'blur' },
          { type: 'email', message: '请输入正确的邮箱格式', trigger: ['blur', 'change'] }
        ],
        phone: [
          // { required: true, message: '请输入手机号', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
        ],
        status: [
          { required: true, message: '请选择状态', trigger: 'change' }
        ],
        roleIds: [
          { required: true, message: '请至少选择一个角色', trigger: 'change', type: 'array' }
        ]
      }
    }
  },
  created() {
    this.getAllRoles();
  },
  methods: {
    // 提交表单
    handleSubmit() {
      this.$refs.userForm.validate(valid => {
        if (valid) {
          // 准备提交的数据，移除确认密码字段
          const submitData = { ...this.userForm }
          console.log(submitData)
          delete submitData.confirmPassword
          // 调用新增用户接口
          addUser(submitData).then(() => {
            Message.success('用户新增成功')
            this.$router.push('/user') // 跳回用户列表页
          }).catch(err => {
            Message.error('用户新增失败：' + err.message)
            console.error('新增用户出错：', err)
          })
        } else {
          // 表单验证失败
          return false
        }
      })
    },
    getAllRoles() {
      getAllRoles().then(res => {
        this.roleList = res.data // 赋值给角色列表，供下拉选择
      }).catch(err => {
        Message.error('获取角色列表失败：' + err.message)
        console.error('获取角色出错：', err)
      })
    },
    // 取消操作
    handleCancel() {
      this.$router.push('/user') // 跳回用户列表页
    }
  }
}
</script>

<style scoped>
.user-form {
  background-color: #fff;
  padding: 20px;
  border-radius: 4px;
}

.form-actions {
  margin-top: 20px;
  text-align: center;
}
</style>
