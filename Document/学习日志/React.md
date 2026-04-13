# React 学习日志

## Day1 — 安装React,ReactRouter,AntDesign
*📅 2026-04-10*

```shell
// React 直接一键下一步就行 使用Vite 进行管理
npm create vite@latest my-app -- --template react-ts
// 安装 Ant Ui框架
npm install antd
// 安装ReactRouter
npm install react-router-dom
// 由于我使用了scss 进行css代码编辑
npm install -D sass-embedded
```

---

## 📅 Day2 — React Router + 表单输入 + CSS Reset
*📅 2026-04-11*

### 一、React Router v6 基础使用

#### 1.1 基本配置（App.tsx）

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LoginView from './pages/Login/LoginView'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginView />} />
      </Routes>
    </BrowserRouter>
  )
}
```

#### 1.2 核心概念

| 组件 | 用途 |
|------|------|
| `BrowserRouter` | 路由容器，包裹整个应用 |
| `Routes` | 路由匹配容器（v6 把 Switch 改名为 Routes） |
| `Route` | 单个路由规则，`path` 匹配路径，`element` 渲染组件 |

#### 1.3 导航方式

**声明式（Link）**：
```tsx
<Link to="/login">去登录</Link>
```

**命令式（useNavigate）**：
```tsx
import { useNavigate } from 'react-router-dom'

function MyComponent() {
  const navigate = useNavigate()

  const handleClick = () => {
    navigate('/login')
    navigate(-1)  // 后退
  }
}
```

---

### 二、表单输入处理

#### 2.1 受控组件（推荐）

```tsx
import { useState } from 'react'

function LoginForm() {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })

  const handleChange = (field) => (e) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }))
  }

  return (
    <input
      value={formData.username}
      onChange={handleChange('username')}
      placeholder="请输入用户名"
    />
  )
}
```

#### 2.2 常用事件

| 事件 | 触发时机 | 使用场景 |
|------|---------|---------|
| `onChange` | 值改变时 | 实时获取输入值（最常用） |
| `onFocus` | 获得焦点 | 输入框高亮、提示 |
| `onBlur` | 失去焦点 | 表单验证 |
| `onKeyDown` | 按下键盘 | 回车提交、ESC 清空 |

#### 2.3 事件对象常用属性

```tsx
function handleEvent(e) {
  e.target.value    // 输入值
  e.target.name     // 元素name属性
  e.target.type     // 元素类型
  e.target.checked  // checkbox/radio 是否选中

  e.preventDefault()     // 阻止默认行为
  e.stopPropagation()    // 阻止事件冒泡
}
```

---

### 三、CSS Reset（样式重置）

#### 3.1 为什么需要 Reset？

不同浏览器默认样式不一致，Reset 能让样式在所有浏览器表现一致。

#### 3.2 Modern Reset 方案

已创建 `src/reset.css`，核心内容包括：

- 移除所有元素的默认 margin/padding
- 统一盒模型为 `border-box`
- 重置 input、button、textarea、select 默认样式
- 处理自动填充背景色问题
- 移除 number input 的上下箭头
- 移除搜索框的清除按钮

#### 3.3 使用方式

在入口文件（`index.css` 或 `App.tsx`）第一行引入：

```tsx
import './reset.css'
```

---

### 四、项目实战 — 登录页面

#### 4.1 当前目录结构

```
src/
├── App.tsx                 # 路由配置
├── reset.css              # 样式重置
├── pages/
│   └── Login/
│       ├── LoginView.tsx   # 页面容器
│       └── LoginView.scss  # 页面样式（渐变背景）
└── componet/
    └── loginFrom/
        ├── loginFrom.tsx   # 表单组件
        └── loginFrom.scss  # 表单样式
```

#### 4.2 组件职责划分

| 组件 | 职责 |
|------|------|
| `App.tsx` | 路由配置，定义页面路径 |
| `LoginView` | 页面布局容器，引入表单组件 |
| `LoginFrom` | 表单逻辑和UI，独立可复用 |

# 📅 Day3 — 表单输入完善

完善了登录表单的用户输入，输入绑定，简单的添加了登录log
