# OneNav Quick Save - Violentmonkey 脚本

一个为 [OneNav](https://github.com/helloxz/onenav) 书签管理系统开发的浏览器脚本，支持快速保存当前网页到 OneNav。

## ✨ 功能特性

- 🎯 **悬浮图标**：页面右下角显示可拖拽的悬浮按钮
- 📝 **快速保存**：一键保存当前页面到 OneNav
- 🎨 **美观界面**：现代化的 UI 设计，流畅的动画效果
- 📋 **自动填充**：自动填充当前页面的 URL 和标题
- 🏷️ **分类管理**：通过 API 获取 OneNav 分类列表
- 🔒 **私有链接**：支持设置链接为私有
- 💬 **详细描述**：可为链接添加描述信息
- ✅ **实时反馈**：保存成功/失败的即时提示

## 📦 安装方法

### 1. 安装浏览器扩展

首先需要安装用户脚本管理器（任选其一）：

- **Tampermonkey** (推荐)
  - [Chrome Web Store](https://chrome.google.com/webstore/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
  - [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/tampermonkey/)
  - [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd)

- **Violentmonkey**
  - [Chrome Web Store](https://chrome.google.com/webstore/detail/violentmonkey/jinjaccalgkegednnccohejagnlnfdag)
  - [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/violentmonkey/)

> ⚠️ **兼容性说明**：脚本 v1.0.1+ 完全兼容 Tampermonkey 和 Violentmonkey。如遇问题，请查看 [Tampermonkey 兼容性文档](./TAMPERMONKEY_COMPATIBILITY.md)。

### 2. 安装脚本

1. 点击 Tampermonkey/Violentmonkey 图标，选择"添加新脚本"
2. 复制 `onenav-quick-save.user.js` 的全部内容
3. 粘贴到编辑器中，保存即可

**或者直接安装：**
- 下载 `onenav-quick-save.user.js` 文件
- 拖拽到浏览器窗口中
- 点击"安装"按钮

## 🔧 配置说明

### 首次使用配置

安装脚本后首次访问任意网页时，会提示配置 OneNav 信息：

1. **OneNav 地址**：你的 OneNav 实例地址（例如：`https://nav.example.com`）
2. **API Token**：OneNav 后台生成的 32 位 Token

### 获取 API Token

1. 登录 OneNav 后台
2. 进入"设置" → "API管理"
3. 生成或复制 Token（32位字符串）

### 手动修改配置

点击保存窗口底部的"配置 OneNav 地址和 Token"链接可随时修改配置。

## 📖 使用说明

### 基本使用流程

1. **打开悬浮按钮**：浏览任意网页时，右下角会显示一个紫色书签图标
2. **移动图标**（可选）：可以拖拽图标到屏幕任意位置
3. **打开保存窗口**：点击图标打开保存表单
4. **填写信息**：
   - URL 和标题已自动填充
   - 选择所属分类（必填）
   - 可选择是否设为私有
   - 可添加描述信息
5. **提交保存**：点击"保存到 OneNav"按钮
6. **查看结果**：保存成功后会显示提示，窗口自动关闭

### 字段说明

| 字段 | 必填 | 说明 |
|------|------|------|
| 链接地址 | ✅ | 自动填充当前页面 URL，可修改 |
| 链接名称 | ✅ | 自动填充当前页面标题，可修改 |
| 所属分类 | ✅ | 从 OneNav 加载分类列表 |
| 是否私有 | ❌ | 勾选后该链接仅自己可见 |
| 描述 | ❌ | 链接的详细描述信息 |

## 🎨 界面预览

### 悬浮按钮
- 渐变紫色圆形按钮
- 鼠标悬停时放大效果
- 可拖拽到任意位置

### 保存窗口
- 居中弹出的模态窗口
- 现代化卡片设计
- 流畅的动画效果
- 表单验证和错误提示

## 🔨 技术实现

### 核心技术
- **纯 JavaScript**：无依赖，轻量级
- **GM API**：使用 Violentmonkey 提供的 API
  - `GM_xmlhttpRequest`：跨域 API 请求
  - `GM_setValue` / `GM_getValue`：配置持久化存储

### 设计原则
- **KISS**：代码简洁清晰，易于维护
- **DRY**：复用函数，避免重复
- **响应式设计**：适配不同屏幕尺寸
- **错误处理**：完善的异常捕获和用户提示

## 🌐 API 接口

### 获取分类列表

```
GET /index.php?c=api&method=get_categorys&token={token}
```

**响应示例：**
```json
{
  "code": 0,
  "data": [
    {"id": 1, "name": "常用工具"},
    {"id": 2, "name": "技术文档"}
  ]
}
```

### 添加链接

```
POST /index.php?c=api&method=add_link
```

**请求参数：**
- `token`: API Token（必填）
- `url`: 链接地址（必填）
- `title`: 链接标题（必填）
- `fid`: 分类ID（必填）
- `property`: 是否私有，0=公开，1=私有（可选）
- `description`: 描述信息（可选）

**响应示例：**
```json
{
  "code": 0,
  "id": "35"
}
```

## ⚠️ 注意事项

1. **配置检查**：首次使用前必须配置 OneNav 地址和 Token
2. **HTTPS 要求**：建议 OneNav 使用 HTTPS 协议
3. **跨域问题**：脚本使用 `GM_xmlhttpRequest` 解决跨域
4. **权限要求**：需要 `@grant` 权限才能正常运行
5. **版本兼容**：适用于 OneNav 最新版本，建议使用官方 API

## 🐛 常见问题

### Q1: 点击悬浮按钮没反应？
- 检查是否已配置 OneNav 地址和 Token
- 打开浏览器控制台查看错误信息
- 确认脚本已启用（扩展图标显示数字）

### Q2: 保存失败提示"获取分类失败"？
- 确认 OneNav 地址和 Token 是否正确
- 检查 OneNav 服务是否正常运行
- 确认 Token 是否有效（未过期）

### Q3: Tampermonkey 中脚本无法使用？
**现象：** 在 Violentmonkey 中可用，但 Tampermonkey 中没有作用

**解决方法：**
1. 确保使用的是 **v1.0.1 或更高版本**
2. 检查权限设置：
   - Tampermonkey → 管理面板 → OneNav Quick Save
   - 确保所有 `@grant` 权限已授予
   - 确保 `@connect` 跨域权限已开启
3. 查看浏览器控制台是否有错误提示
4. 参考详细的 [Tampermonkey 兼容性文档](./TAMPERMONKEY_COMPATIBILITY.md)

### Q4: 拖拽悬浮按钮后自动打开窗口？
- 这是正常行为，点击（拖拽距离很小）时会打开窗口
- 如需纯拖拽，拖动距离要大于 5 像素

### Q5: 链接重复提示？
- OneNav 会检测重复链接
- 可以在后台管理中查找并编辑已有链接

### Q6: 配置无法保存？
**Tampermonkey 特有问题：**
- 检查浏览器是否允许网站存储数据
- 确认未使用隐私/无痕模式
- 检查 Tampermonkey 存储权限是否开启
- 尝试重新安装脚本

## 📝 更新日志

### v1.0.1 (2025-10-31)
- ✨ 添加 Tampermonkey 完全兼容支持
- ✨ 添加 GM API 兼容层（支持新旧版本 API）
- ✨ 添加弹窗 loading 遮罩动画
- ✅ 改进初始化流程，增加错误检测
- ✅ 调整运行时机为 document-idle
- 📝 添加详细的兼容性文档

### v1.0.0 (2025-10-31)
- ✨ 初始版本发布
- ✅ 实现悬浮图标和拖拽功能
- ✅ 实现保存表单和 UI
- ✅ 集成 OneNav API
- ✅ 自动填充当前页面信息
- ✅ 配置持久化存储

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 🔗 相关链接

- [OneNav 项目](https://github.com/helloxz/onenav)
- [OneNav 文档](https://doc.xiaoz.org/books/onenav)
- [Violentmonkey](https://violentmonkey.github.io/)

---

**享受更便捷的书签管理体验！** 🚀
