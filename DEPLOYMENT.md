# 部署配置说明

## 环境变量配置

在部署前，请确保在 Cloudflare Workers 中配置以下环境变量：

### 必需的环境变量

1. **GEMINI_API_KEY**
   - Google Gemini API 密钥
   - 用于 SEO 分析功能
   - 获取方式：https://ai.google.dev/

2. **ADMIN_USER** (可选)
   - 管理员用户名
   - 如果不设置，默认为 'admin'

3. **ADMIN_PASS** (可选)
   - 管理员密码
   - 如果不设置，默认为 '123456'

## 部署步骤

1. **准备环境变量**
   ```bash
   # 复制模板文件
   cp wrangler.toml.template wrangler.toml
   
   # 编辑 wrangler.toml，取消注释环境变量部分
   # 并填入实际的值
   ```

2. **本地测试**
   ```bash
   npm run dev
   ```

3. **部署到 Cloudflare Workers**
   ```bash
   npm run deploy
   ```

## 性能优化特性

本次优化包含以下性能改进：

- ✅ 正则表达式预编译
- ✅ 字符串处理优化
- ✅ HTML/CSS 压缩
- ✅ 请求超时控制
- ✅ 输入验证和大小限制
- ✅ 错误处理优化
- ✅ 安全性改进

## 监控建议

建议在 Cloudflare Dashboard 中启用以下监控：

1. **Workers Analytics** - 监控请求量和响应时间
2. **Workers Logs** - 查看错误日志和调试信息
3. **Real User Monitoring (RUM)** - 监控实际用户体验

## 故障排除

### 常见问题

1. **GEMINI_API_KEY 未设置**
   - 错误：`服务配置错误：缺少API密钥`
   - 解决：在环境变量中设置正确的 API 密钥

2. **请求超时**
   - 错误：`请求超时，请稍后重试`
   - 解决：检查目标网站是否可访问，或考虑增加超时时间

3. **页面过大**
   - 错误：`页面内容过大，无法处理`
   - 解决：当前限制为 5MB，可考虑增加限制或优化目标页面

### 调试模式

在开发环境中，可以通过浏览器开发者工具查看：

1. Network 标签页 - 查看请求和响应
2. Console 标签页 - 查看错误信息
3. Application 标签页 - 查看 localStorage 和 cookies