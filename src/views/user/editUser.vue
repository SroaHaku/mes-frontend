<template>
    <PageContainer title="编辑用户">
        <el-form ref="userForm" :model="userForm" :rules="rules" label-width="100px" class="user-form">
            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="用户名" prop="username">
                        <el-input v-model="userForm.username" placeholder="请输入用户名" maxlength="20" disabled></el-input>
                        <div class="el-form-item__error">用户名不可修改</div>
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
                        <el-input v-model="userForm.password" type="password" placeholder="不修改请留空" show-password
                            maxlength="20"></el-input>
                        <div class="el-form-item__error">留空表示不修改密码</div>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="确认密码" prop="confirmPassword">
                        <el-input v-model="userForm.confirmPassword" type="password" placeholder="不修改请留空" show-password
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
                            <el-option v-for="role in roleList" :key="role.id" :label="role.roleName"
                                :value="role.id"></el-option>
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
import { getUserById, updateUser, getAllRoles } from '@/api/user'
import { Message, Loading, Alert } from 'element-ui'
import { logout } from '@/api/user'
import { mapActions } from 'vuex'

export default {
    components: { PageContainer },
    data() {
        // 密码验证函数（非必填，填写时需满足长度≥6位）
        const validatePassword = (rule, value, callback) => {
            if (value !== '') {
                if (value.length < 6) {
                    callback(new Error('密码长度不能少于6位'))
                } else {
                    // 若确认密码已填写，触发确认密码验证
                    if (this.userForm.confirmPassword !== '') {
                        this.$refs.userForm.validateField('confirmPassword')
                    }
                    callback()
                }
            } else {
                callback()
            }
        }

        // 确认密码验证函数（密码填写时，确认密码必输且需与密码一致）
        const validateConfirmPassword = (rule, value, callback) => {
            if (value !== '' || this.userForm.password !== '') {
                if (value === '') {
                    callback(new Error('请输入确认密码'))
                } else if (value !== this.userForm.password) {
                    callback(new Error('两次输入密码不一致'))
                } else {
                    callback()
                }
            } else {
                callback()
            }
        }

        return {
            roleList: [], // 角色列表（用于下拉选择）
            userId: null, // 当前编辑的用户ID
            userForm: { // 表单数据模型
                id: '',
                username: '',
                realName: '',
                password: '',
                confirmPassword: '',
                email: '',
                phone: '',
                status: 1, // 默认状态：正常
                roleIds: [] // 关联的角色ID数组（多选）
            },
            rules: { // 表单验证规则
                username: [
                    { required: true, message: '用户名不能为空', trigger: 'blur' }
                ],
                realName: [
                    { required: true, message: '请输入真实姓名', trigger: 'blur' },
                    { min: 2, max: 20, message: '真实姓名长度在 2 到 20 个字符', trigger: 'blur' }
                ],
                password: [
                    { validator: validatePassword, trigger: 'blur' }
                ],
                confirmPassword: [
                    { validator: validateConfirmPassword, trigger: 'blur' }
                ],
                email: [
                    { type: 'email', message: '请输入正确的邮箱格式', trigger: ['blur', 'change'] }
                ],
                phone: [
                    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
                ],
                status: [
                    { required: true, message: '请选择状态', trigger: 'change' }
                ],
                roleIds: [
                    { required: true, message: '请至少选择一个角色', trigger: 'change' }
                ]
            }
        }
    },
    created() {
        // 页面创建时初始化：1.获取角色列表 2.验证并加载用户信息
        this.getAllRoles()
        this.initUserId()
    },
    methods: {
        ...mapActions('user', ['logout']),
        // 初始化用户ID（从路由参数获取并验证有效性）
        initUserId() {
            const userId = this.$route.params.id
            // 验证ID：非空且为数字
            if (!userId || isNaN(Number(userId))) {
                Message.error('无效的用户ID')
                this.$router.push('/user')
                return
            }
            this.userId = Number(userId)
            this.loadUserInfo() // 验证通过后加载用户信息
        },

        // 加载当前用户的详细信息
        async loadUserInfo() {
            const loading = Loading.service({ text: '加载用户信息中...' })
            try {
                const res = await getUserById(this.userId)
                const user = res.data || {}
                // 初始化表单（清空密码字段，避免回显原密码）
                this.userForm = {
                    ...user,
                    password: '',
                    confirmPassword: '',
                    roleIds: user.roleIds || [] // 处理角色ID为空的情况
                }
            } catch (err) {
                console.error('加载用户信息失败：', err.response || err)
                Message.error('加载用户信息失败：' + (err.message || '网络异常'))
                this.$router.push('/user') // 加载失败返回用户列表
            } finally {
                loading.close() // 无论成功失败，关闭加载动画
            }
        },

        handleSubmit() {
            this.$refs.userForm.validate(valid => {
                if (valid) {
                    const submitData = { ...this.userForm }
                    delete submitData.confirmPassword

                    // 前端标记：是否填写了新密码（留空=没改，填写=改了）
                    const isPasswordFilled = submitData.password !== ''
                    if (!isPasswordFilled) {
                        delete submitData.password // 留空不传给后端
                    }

                    // 调用后端接口（后端返回布尔值：true=编辑自身，false=编辑他人）
                    updateUser(submitData)
                        .then(isEditSelf => { // isEditSelf：后端返回的“是否编辑自身”标识
                            Message.success('用户编辑成功')

                            // 强制登出条件：编辑自身账号 + 填写了新密码
                            if (isEditSelf && isPasswordFilled) {
                                this.$alert(
                                    '您已修改自身账号的密码，将强制登出，请重新登录',
                                    '密码修改提示',
                                    { type: 'info', closeOnClickModal: false }
                                ).then(async () => {
                                    try {
                                        // ✅ 关键：调用 Vuex 的 logout 方法（自动处理后端登出+前端状态清除）
                                        await this.logout()
                                        // ✅ 跳转登录页，加 replace: true 解决路由重定向冲突
                                        this.$router.push({ path: '/login', replace: true })
                                    } catch (err) {
                                        // 即使后端登出接口失败，Vuex 的 logout 也已清除前端状态，仍跳转登录页
                                        this.$router.push({ path: '/login', replace: true })
                                    }
                                })
                            } else {
                                // 不满足登出条件，返回用户列表
                                this.$router.push({ path: '/user', replace: true })
                            }
                        })
                        .catch(err => {
                            console.error('编辑失败：', err)
                            Message.error('用户编辑失败：' + (err.message || '网络异常'))
                        })
                } else {
                    Message.warning('表单验证失败，请检查必填项')
                    return false
                }
            })
        },
        // 取消编辑（返回用户列表）
        handleCancel() {
            this.$router.push('/user')
        },

        // 获取所有角色列表（用于角色选择下拉框）
        getAllRoles() {
            getAllRoles()
                .then(res => {
                    this.roleList = res.data || []
                })
                .catch(err => {
                    console.error('获取角色列表失败：', err.response || err)
                    Message.error('获取角色列表失败：' + (err.message || '角色数据加载异常'))
                })
        }
    }
}
</script>

<style scoped>
/* 表单容器样式 */
.user-form {
    background-color: #fff;
    padding: 20px;
    border-radius: 4px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

/* 按钮区域样式 */
.form-actions {
    margin-top: 30px;
    text-align: center;
}

/* 自定义提示文本样式（非错误提示，用灰色） */
.el-form-item__error {
    padding-top: 5px;
    color: #606266;
    font-size: 12px;
}

/* 调整下拉选择框高度，与输入框对齐 */
.el-select {
    height: 40px;
}
</style>