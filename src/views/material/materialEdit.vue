<template>
  <PageContainer :title="isEdit ? '编辑物料' : (isCopy ? '复制物料' : '新增物料')">
    <el-card class="edit-card" shadow="hover">
      <el-form ref="materialForm" :model="materialForm" :rules="rules" label-width="120px" size="medium">
        <!-- 基础信息区域 -->
        <el-divider content-position="left">基础信息</el-divider>
        <el-row>
          <el-col :span="8">
            <el-form-item label="物料编码" prop="materialCode">
              <!-- 新增模式且未生成条码：显示按钮；编辑/复制模式直接显示输入框 -->
              <el-button v-if="!isEdit && !isCopy && !isCodeGenerated" type="primary" icon="el-icon-barcode"
                @click="handleGenerateCode">
                生成条码
              </el-button>
              <!-- 编辑/复制模式 或 新增模式已生成条码：显示输入框 -->
              <el-input v-else v-model="materialForm.materialCode" readonly placeholder="生成的条码"></el-input>
              <el-tooltip effect="dark" content="编辑和复制时不可修改" placement="top">
                <i class="el-icon-info" v-if="isEdit || isCopy"></i>
              </el-tooltip>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="物料名称" prop="materialName">
              <el-input v-model="materialForm.materialName" placeholder="请输入物料名称" clearable></el-input>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="物料类型" prop="categoryId">
              <el-select v-model="materialForm.categoryId" placeholder="请选择物料类型" clearable :disabled="isEdit">
                <el-option v-for="category in categoryList" :key="category.id" :label="category.name"
                  :value="category.id"></el-option>
              </el-select>
              <el-tooltip effect="dark" content="编辑时不可修改物料类型" placement="top" v-if="isEdit">
                <i class="el-icon-info" style="margin-left: 8px;"></i>
              </el-tooltip>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 新增：品牌、采购单价、库存数量 行 -->
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="品牌" prop="brand">
              <el-select v-model="materialForm.brand" placeholder="请选择品牌" clearable>
                <el-option label="华天科技" value="华天科技"></el-option>
                <el-option label="国巨" value="国巨"></el-option>
                <el-option label="标准件厂" value="标准件厂"></el-option>
                <el-option label="三星" value="三星"></el-option>
                <el-option label="其它" value="其它"></el-option>
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="采购单价" prop="purchasePrice">
              <el-input v-model="materialForm.purchasePrice" placeholder="请输入采购单价" type="text"
                @input="handlePriceInput"></el-input>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="库存数量" prop="stockQuantity">
              <el-input v-model.number="materialForm.stockQuantity" placeholder="请输入库存数量" type="number" min="1"
                step="1"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="规格型号" prop="specification">
              <el-input v-model="materialForm.specification" placeholder="请输入规格型号" clearable></el-input>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="计量单位" prop="unit">
              <el-select v-model="materialForm.unit" placeholder="请选择计量单位" clearable>
                <el-option v-for="unit in unitList" :key="unit.value" :label="unit.label"
                  :value="unit.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="物料状态" prop="status" v-if="isEdit">
              <el-select v-model="materialForm.status" placeholder="请选择物料状态">
                <el-option label="在用" value="active"></el-option>
                <el-option label="停用" value="inactive"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 库存信息区域 -->
        <el-divider content-position="left">库存信息</el-divider>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="安全库存阈值" prop="minStock">
              <el-input v-model.number="materialForm.minStock" placeholder="请输入安全库存阈值" type="number" min="0"></el-input>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="所属仓库" prop="warehouseId">
              <el-select v-model="materialForm.warehouseId" placeholder="请选择所属仓库" clearable>
                <el-option v-for="warehouse in warehouseList" :key="warehouse.id" :label="warehouse.name"
                  :value="warehouse.id"></el-option>
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="是否关键物料">
              <el-switch v-model="materialForm.isCritical" active-text="是" inactive-text="否"></el-switch>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 扩展信息区域 -->
        <el-divider content-position="left">扩展信息</el-divider>

        <el-row :gutter="20">
          <el-col :span="16">
            <el-form-item label="关联供应商" prop="supplierIds">
              <el-select v-model="materialForm.supplierIds" placeholder="请选择关联供应商" multiple collapse-tags>
                <el-option v-for="supplier in supplierList" :key="supplier.id" :label="supplier.name"
                  :value="supplier.id"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注信息">
              <el-input v-model="materialForm.description" placeholder="请输入备注信息" type="textarea" rows="4"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="附件上传">
              <el-upload class="upload-demo" action="" :http-request="handleFileUpload" :on-remove="handleRemove"
                :file-list="fileList" :auto-upload="false" list-type="picture-card" ref="upload">
                <i class="el-icon-plus"></i>
                <div slot="tip" class="el-upload__tip">
                  支持上传图片、文档，单个文件不超过5MB
                </div>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 操作按钮 -->
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :disabled="submitting">保存</el-button>
          <el-button type="success" @click="handleSubmitAndContinue" v-if="!isEdit && !isCopy" :disabled="submitting">
            保存并继续新增
          </el-button>
          <el-button @click="handleCancel" :disabled="submitting">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </PageContainer>
</template>

<script>
import PageContainer from '@/components/PageContainer'
import {
  getMaterialById,
  saveMaterial,
  updateMaterial,
  getMaterialCategory,
  getWarehouseList,
  getSupplierList,
  uploadMaterialFile,
  checkMaterialCodeExists,
} from '@/api/material'
import { Message, MessageBox } from 'element-ui'

export default {
  components: { PageContainer },
  name: 'materialEdit',
  data() {
    return {
      isComposing: false,
      isCodeGenerated: false,
      categoryCodeMap: {
        "电子元器件": "COM",    // 电子元器件前缀为 COM
        "传感器": "SEN",       // 传感器前缀为 SEN
        "机械零件": "PAR",      // 机械零件前缀为 PAR
        "电阻电容": "RES"       // 电阻电容前缀为 RES
      },
      // 表单数据：新增 brand（品牌）、purchasePrice（采购单价）、stockQuantity（库存数量）
      materialForm: {
        id: null,
        materialCode: '',
        materialName: '',
        categoryId: '',
        brand: '', // 新增：品牌
        purchasePrice: null, // 新增：采购单价（初始为null，避免默认0触发验证）
        stockQuantity: null, // 新增：库存数量（初始为null，避免默认0触发验证）
        specification: '',
        unit: '',
        status: 'active',
        isCritical: false,
        minStock: 0,
        warehouseId: '',
        supplierIds: [],
        description: ''
      },
      // 验证规则：新增 brand、purchasePrice、stockQuantity 的必填+格式验证
      rules: {
        materialCode: [
          { required: () => !this.isCopy && !this.isEdit, message: '请输入物料编码', trigger: 'blur' },
          { max: 50, message: '物料编码长度不能超过50个字符', trigger: 'blur' }
        ],
        materialName: [
          { required: true, message: '请输入物料名称', trigger: 'blur' },
          { max: 100, message: '物料名称长度不能超过100个字符', trigger: 'blur' }
        ],
        categoryId: [
          { required: true, message: '请选择物料类型', trigger: 'change' }
        ],
        // 新增：品牌验证（必填）
        brand: [
          { required: true, message: '请选择品牌', trigger: 'change' }
        ],
        // 新增：采购单价验证（必填+正整数/正小数）
        purchasePrice: [
          { required: true, message: '请输入采购单价', trigger: 'blur' },
          {
            pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
            message: '采购单价必须为正整数或保留1-2位的正小数',
            trigger: 'blur'
          }
        ],
        // 新增：库存数量验证（必填+正整数）
        stockQuantity: [
          { required: true, message: '请输入库存数量', trigger: 'blur' },
          {
            pattern: /^[1-9]\d*$/, // 纯数字且为正整数（1+）
            message: '库存数量必须为正整数',
            trigger: 'blur'
          }
        ],
        unit: [
          { required: true, message: '请选择计量单位', trigger: 'change' }
        ],
        minStock: [
          { required: true, message: '请输入安全库存阈值', trigger: 'blur' },
          { type: 'number', min: 0, message: '安全库存阈值必须为非负整数', trigger: 'blur' }
        ]
      },
      // 下拉列表数据
      categoryList: [],
      unitList: [
        { label: '个', value: '个' },
        { label: '件', value: '件' },
        { label: '箱', value: '箱' },
        { label: 'kg', value: 'kg' },
        { label: 'g', value: 'g' },
        { label: 'm', value: 'm' },
        { label: 'cm', value: 'cm' }
      ],
      warehouseList: [],
      supplierList: [],
      // 文件上传
      fileList: [],
      // 页面状态标识
      isEdit: false,
      isCopy: false,
      // 提交状态
      submitting: false
    }
  },
  mounted() {
    const inputElement = this.$refs.materialForm.$el.querySelector('[prop="purchasePrice"] input');
    if (inputElement) {
      inputElement.addEventListener('compositionstart', () => {
        this.isComposing = true;
      });
      inputElement.addEventListener('compositionend', () => {
        this.isComposing = false;
        this.handlePriceInput(); // 输入法完成后再处理
      });
    }
  },
  created() {
    // 从路由参数判断页面状态
    const routeQuery = this.$route.query
    if (routeQuery.id) {
      this.isEdit = true
      this.loadMaterialData(routeQuery.id)
    } else if (routeQuery.copyFrom) {
      this.isCopy = true
      this.loadMaterialData(routeQuery.copyFrom, true)
    } else {
      this.generateDefaultCode()
    }

    // 加载基础数据
    this.loadBaseData()
  },
  watch: {
    "materialForm.categoryId"(newVal, oldVal) {
      // 1. 切换物料类型时：重置物料编码（核心新增逻辑）
      if (oldVal !== newVal) { // 避免初始值触发（仅当值真正变化时执行）
        this.resetMaterialCodeByMode(); // 按页面模式重置编码
      }
      // 2. 原有逻辑：触发 categoryId 字段校验
      if (newVal) {
        this.$refs.materialForm.validateField('categoryId');
      }
    },
  },
  methods: {
    handlePriceInput() {
      if (this.isComposing) return; // 解决输入法输入时的冲突

      let value = this.materialForm.purchasePrice || '';

      // 移除非数字和非小数点的字符
      value = value.replace(/[^\d.]/g, '');

      // 限制只保留一个小数点
      const dotIndex = value.indexOf('.');
      if (dotIndex !== -1) {
        // 只保留第一个小数点
        value = value.slice(0, dotIndex + 1) + value.slice(dotIndex + 1).replace(/\./g, '');

        // 限制小数点后最多两位（编辑时允许临时超过，提交时再处理）
        const decimalPart = value.split('.')[1];
        if (decimalPart && decimalPart.length > 2) {
          value = value.slice(0, dotIndex + 3);
        }
      }

      // 处理以多个0开头的情况
      if (value.startsWith('0') && value.length > 1 && value.charAt(1) !== '.') {
        value = '0' + value.slice(1).replace(/^0+/, '');
      }

      // 不自动格式化，仅在提交时处理（保留用户输入的原始状态）
      this.materialForm.purchasePrice = value;
    },
    // 加载物料数据：新增 brand、purchasePrice、stockQuantity 的回显
    loadMaterialData(id, isCopy = false) {
      getMaterialById(id).then(res => {
        if (res.code === 200 && res.data) {
          this.materialForm = {
            ...res.data,
            isCritical: res.data.isCritical === 1,
            // 新增：回显品牌（若后端返回为null，默认空字符串）
            brand: res.data.brand || '',
            // 新增：回显采购单价（确保为数字类型）
            purchasePrice: res.data.purchasePrice ? Number(res.data.purchasePrice).toFixed(2) : null,
            // 新增：回显库存数量（确保为数字类型）
            stockQuantity: res.data.stockQuantity ? Number(res.data.stockQuantity) : null,
            // 所属仓库：回显仓库ID（用于下拉框选中）
            warehouseId: res.data.warehouseId || '',
            // 关联供应商：回显供应商ID列表（用于多选框选中）
            supplierIds: res.data.supplierIds || []
          }

          // 复制时处理
          if (isCopy) {
            this.materialForm.id = null
            this.materialForm.materialCode = `${this.materialForm.materialCode}_COPY`
            // 复制时重置库存数量（避免与原物料库存冲突）
            this.materialForm.stockQuantity = null
          }

          // 处理供应商ID格式转换
          if (this.materialForm.supplierIds && typeof this.materialForm.supplierIds === 'string') {
            this.materialForm.supplierIds = this.materialForm.supplierIds.split(',').map(Number)
          }

          // 新增：编辑/复制模式下，强制设置isCodeGenerated为true（表示已有编码）
          this.isCodeGenerated = true; // 关键修复：确保输入框能渲染
        } else {
          Message.error('获取物料信息失败')
          this.handleCancel()
        }
      }).catch(err => {
        console.error('获取物料信息失败:', err);
        Message.error('获取物料信息失败')
        this.handleCancel()
      })
    },
    resetMaterialCodeByMode() {
      if (!this.isEdit && !this.isCopy) {
        // 仅新增模式：重置编码+生成状态
        this.generateDefaultCode();
        this.isCodeGenerated = false;
      } else {
        // 编辑/复制模式：保留后端返回的编码，不做清空
        this.isCodeGenerated = true; // 确保输入框能渲染（与loadMaterialData中的设置一致）
      }

      // 仅新增模式触发编码验证，编辑/复制模式跳过（避免不必要警告）
      if (!this.isEdit && !this.isCopy) {
        this.$refs.materialForm.validateField('materialCode');
      }
    },
    // 加载基础数据
    loadBaseData() {
      // 获取物料类型
      getMaterialCategory().then(res => {
        if (res.code === 200 && res.data) {
          this.categoryList = res.data
        }
      }).catch(err => {
        console.error('获取物料类型失败:', err);
      })

      // 获取仓库列表
      getWarehouseList().then(res => {
        if (res.code === 200 && res.data) {
          this.warehouseList = res.data
        }
      }).catch(err => {
        console.error('获取仓库列表失败:', err);
      })

      // 获取供应商列表
      getSupplierList().then(res => {
        if (res.code === 200 && res.data) {
          this.supplierList = res.data
        }
      }).catch(err => {
        console.error('获取供应商列表失败:', err);
      })
    },

    // 生成默认编码
    generateDefaultCode() {
      const date = new Date()
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const random = Math.floor(Math.random() * 1000000).toString().padStart(4, '0')
      this.materialForm.materialCode = `MAT${year}${month}${day}${random}`
    },

    // 点击“生成条码”按钮触发的方法
    async handleGenerateCode() {
      // 1. 根据 categoryId 查找对应的 categoryName
      const category = this.categoryList.find(item => item.id === this.materialForm.categoryId);
      const categoryName = category ? category.name : '';
      // 2. 校验物料类型是否已选择
      if (!categoryName) {
        this.$message.warning("请先选择物料类型");
        return;
      }
      // 3. 获取类型对应的前缀
      const prefix = this.categoryCodeMap[categoryName] || "MAT";
      // 4. 生成基础条码
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const timestamp = String(Date.now()).slice(-6); // 毫秒级后缀
      let newCode = `${prefix}${year}${month}${day}${timestamp}`;
      // 5. 重复检测+自动重试
      let isDuplicate = await this.checkCodeDuplicate(newCode);
      let retryCount = 0;
      while (isDuplicate && retryCount < 5) {
        retryCount++;
        const random = Math.floor(Math.random() * 100).toString().padStart(2, "0");
        newCode = `${prefix}${year}${month}${day}${timestamp}${random}`;
        isDuplicate = await this.checkCodeDuplicate(newCode);
      }

      // 6. 处理最终结果
      if (isDuplicate) {
        this.$message.error("生成失败，条码重复次数过多，请重试");
      } else {
        this.materialForm.materialCode = newCode;
        this.isCodeGenerated = true;
        this.$message.success("条码生成成功");
      }
    },

    // 检查条码是否重复
    checkCodeDuplicate(code) {
      return new Promise((resolve) => {
        checkMaterialCodeExists({ materialCode: code })
          .then((res) => {
            const exists = (res.data && res.data.exists) || false;
            resolve(exists);
          })
          .catch((err) => {
            console.error('检测条码重复接口异常:', err);
            resolve(false); // 接口异常时默认不重复
          })
      });
    },

    // 处理文件上传
    handleFileUpload(params) {
      const formData = new FormData()
      formData.append('file', params.file)
      formData.append('materialId', this.materialForm.id || '')

      uploadMaterialFile(formData).then(res => {
        if (res.code === 200) {
          Message.success('文件上传成功')
          params.onSuccess()
        } else {
          Message.error('文件上传失败: ' + (res.msg || '未知错误'))
          params.onError()
        }
      }).catch(err => {
        console.error('文件上传异常:', err);
        Message.error('文件上传失败')
        params.onError()
      })
    },

    // 移除文件
    handleRemove(file, fileList) {
      this.fileList = fileList
    },

    handleSubmit(continueAdd = false) {
      // 1. 表单验证：valid为true表示验证通过
      this.$refs.materialForm.validate(valid => {
        if (valid) {
          this.submitting = true; // 防止重复提交：禁用按钮
          // 提交前才进行最终格式化
          let formattedPrice = String(this.materialForm.purchasePrice || '');
          if (formattedPrice) {
            // 补全小数点和两位小数
            if (!formattedPrice.includes('.')) {
              formattedPrice += '.00';
            } else {
              const parts = formattedPrice.split('.');
              if (parts[1].length === 1) {
                formattedPrice += '0';
              } else if (parts[1].length > 2) {
                formattedPrice = parts[0] + '.' + parts[1].slice(0, 2);
              }
            }
          }
          // 2. 构建提交参数：新增 brand、purchasePrice、stockQuantity 的参数传递
          const submitData = {
            ...this.materialForm,
            // 关键物料：布尔值 → 后端需要的数字（1=是，0=否）
            isCritical: this.materialForm.isCritical ? 1 : 0,
            // 新增：确保采购单价保留2位小数（避免后端精度问题）
            purchasePrice: formattedPrice ? parseFloat(formattedPrice) : null,
            // 新增：确保库存数量为整数（避免后端类型错误）
            stockQuantity: this.materialForm.stockQuantity ? Math.floor(this.materialForm.stockQuantity) : 0,
            // 仓库ID：若未选择，赋值空字符串（避免后端接收undefined）
            warehouseId: this.materialForm.warehouseId || '',
            // 供应商ID列表：确保为数组（无选择时为空数组，而非null/undefined）
            supplierIds: Array.isArray(this.materialForm.supplierIds)
              ? this.materialForm.supplierIds
              : []
          };

          // 3. 打印提交参数：便于调试（生产环境可删除）
          console.log('最终提交参数:', submitData);

          // 4. 选择接口：编辑模式用updateMaterial，新增/复制模式用saveMaterial
          const apiMethod = this.isEdit ? updateMaterial : saveMaterial;

          // 5. 调用接口提交数据
          apiMethod(submitData)
            .then(res => {
              this.submitting = false; // 恢复提交状态

              // 6. 接口成功处理（按业务模式区分行为）
              if (res.code === 200) {
                Message.success(this.isEdit ? '更新成功' : '新增成功');

                // 核心逻辑：仅「新增模式」+「continueAdd=true」时留在当前页面，其他情况跳转列表
                const isAddMode = !this.isEdit && !this.isCopy;
                if (isAddMode && continueAdd) {
                  // 新增模式-保存并继续：重置表单+状态，准备下一次新增
                  this.$refs.materialForm.resetFields(); // 重置表单输入框（基于初始值）
                  this.generateDefaultCode(); // 重新生成默认物料编码
                  // 重置新增字段：品牌、采购单价、库存数量
                  this.materialForm.brand = '';
                  this.materialForm.purchasePrice = null;
                  this.materialForm.stockQuantity = null;
                  // 重置原有字段
                  this.materialForm.status = 'active'; // 重置物料状态为“在用”
                  this.materialForm.isCritical = false; // 重置“关键物料”为“否”
                  this.fileList = []; // 清空上传文件列表
                  this.isCodeGenerated = false; // 重置条码生成状态（允许重新生成）

                  // 优化体验：重置后聚焦到“物料名称”输入框
                  this.$nextTick(() => {
                    const nameInput = this.$refs.materialForm.$el.querySelector('[prop="materialName"] input');
                    if (nameInput) nameInput.focus();
                  });
                } else {
                  // 其他场景（编辑/复制/新增普通保存）：跳转物料列表页
                  this.$router.push('/material/materialList');
                }
              } else {
                // 接口返回错误（如参数校验失败）
                Message.error(res.msg || (this.isEdit ? '更新失败' : '新增失败'));
              }
            })
            .catch(err => {
              // 7. 接口异常处理（如网络错误、后端报错）
              this.submitting = false;
              console.error('提交接口异常:', err); // 打印异常栈，便于排查问题
              Message.error(this.isEdit ? '更新失败（网络或服务器异常）' : '新增失败（网络或服务器异常）');
            });
        }
      });
    },

    // 保存并继续新增
    handleSubmitAndContinue() {
      this.handleSubmit(true)
    },

    // 取消操作
    handleCancel() {
      // 直接判断表单是否有修改，而非触发完整验证
      const isDirty = Object.keys(this.materialForm).some(key => {
        // 排除初始值为空的字段，仅判断有值的字段是否被修改（根据实际需求调整）
        const initialValue = this.$options.data().materialForm[key];
        return this.materialForm[key] !== initialValue;
      });

      if (isDirty) {
        MessageBox.confirm(
          '您有未保存的内容，确定要离开吗？',
          '确认离开',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        ).then(() => {
          this.$router.push('/material/materialList');
        }).catch(() => { });
      } else {
        this.$router.push('/material/materialList');
      }

      // 重置表单状态，避免残留验证样式
      if (this.$refs.materialForm) {
        this.$refs.materialForm.resetFields();
      }
    }
  }
}
</script>

<style scoped>
.edit-card {
  padding: 20px;
}

.el-divider--horizontal {
  margin: 15px 0;
}

.el-upload__tip {
  margin-top: 5px;
}

.el-form-item {
  margin-bottom: 20px;
}
</style>