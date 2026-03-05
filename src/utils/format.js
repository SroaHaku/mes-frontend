// src/utils/dateFormat.js
/**
 * 格式化ISO时间为 "YYYY-MM-DD HH:mm:ss" 格式（处理时区差+8小时）
 * @param {string|null} isoTime - 后端返回的ISO时间（如 "2025-09-21T03:55:43.000Z"）
 * @returns {string} 格式化后的时间字符串，空值返回空字符串
 */
export function formatDateTime(isoTime) {
  if (!isoTime) return ''; // 处理空值，避免报错
  const date = new Date(isoTime);
  date.setHours(date.getHours());
  
  // 补零函数（复用逻辑，避免重复代码）
  const padZero = (num) => String(num).padStart(2, '0');
  
  const year = date.getFullYear();
  const month = padZero(date.getMonth() + 1); // 月份从0开始，需+1
  const day = padZero(date.getDate());
  const hours = padZero(date.getHours());
  const minutes = padZero(date.getMinutes());
  const seconds = padZero(date.getSeconds());
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// 可扩展其他时间格式化函数（如只显示日期 "YYYY-MM-DD"）
export function formatDate(isoTime) {
  if (!isoTime) return '';
  const formatted = formatDateTime(isoTime);
  return formatted.split(' ')[0]; // 截取日期部分
}