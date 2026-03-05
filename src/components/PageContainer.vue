<template>
  <div class="page-container">
    <!-- 页面头部：标题+操作按钮 -->
    <div class="page-header">
      <h2 class="page-title">{{ title }}</h2>
      <div class="page-actions" v-if="$slots.actions">
        <slot name="actions"></slot>
      </div>
    </div>

    <!-- 页面内容区 -->
    <div class="page-content">
      <slot></slot>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    // 页面标题
    title: {
      type: String,
      required: true
    }
  }
}
</script>

<style scoped>
.page-container {
  background-color: #fff;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  height: 100%;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f5f5f5;
}

.page-title {
  font-size: 18px;
  color: #333;
  margin: 0;
  font-weight: 500;
}

.page-actions {
  display: flex;
  gap: 10px;
}
</style>