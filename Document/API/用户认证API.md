# 用户认证API接口文档

## 基础信息
- **基础URL**: `http://localhost:8080/api`
- **认证方式**: Bearer Token (JWT)
- **内容类型**: `application/json`

---

## 用户注册

### POST /auth/register

**描述**: 创建新用户账户

**请求体**:
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "fullName": "John Doe"
}
```

**字段说明**:
- `username` (string, 必填): 用户名，3-50个字符，只能包含字母、数字和下划线
- `email` (string, 必填): 邮箱地址，必须符合邮箱格式
- `password` (string, 必填): 密码，8-50个字符，必须包含大小写字母、数字和特殊字符
- `fullName` (string, 可选): 用户真实姓名，最多100个字符

**成功响应** (200):
```json
{
  "success": true,
  "message": "用户注册成功",
  "data": {
    "user": {
      "id": 1,
      "username": "john_doe",
      "email": "john@example.com",
      "fullName": "John Doe",
      "status": "ACTIVE",
      "createdAt": "2025-01-15T10:30:00Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 3600
    }
  }
}
```

**错误响应**:
- `400` - 参数验证失败
- `409` - 用户名或邮箱已存在

---

## 用户登录

### POST /auth/login

**描述**: 用户登录认证

**请求体**:
```json
{
  "username": "john_doe",
  "password": "SecurePass123!",
  "rememberMe": false
}
```

**字段说明**:
- `username` (string, 必填): 用户名
- `password` (string, 必填): 密码
- `rememberMe` (boolean, 可选): 是否记住登录状态，默认false

**成功响应** (200):
```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "user": {
      "id": 1,
      "username": "john_doe",
      "email": "john@example.com",
      "fullName": "John Doe",
      "status": "ACTIVE",
      "aiEnabled": true,
      "lastLoginAt": "2025-01-15T14:25:00Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 3600,
      "tokenType": "Bearer"
    }
  }
}
```

**错误响应**:
- `400` - 参数验证失败
- `401` - 用户名或密码错误
- `423` - 账户被锁定

---

## Token刷新

### POST /auth/refresh-token

**描述**: 使用刷新令牌获取新的访问令牌

**请求体**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**字段说明**:
- `refreshToken` (string, 必填): 刷新令牌

**成功响应** (200):
```json
{
  "success": true,
  "message": "Token刷新成功",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 3600
  }
}
```

**错误响应**:
- `400` - 参数验证失败
- `401` - 刷新令牌无效或已过期

---

## 用户退出

### POST /auth/logout

**描述**: 用户退出登录，撤销当前令牌

**请求头**:
```
Authorization: Bearer {accessToken}
```

**请求体**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**字段说明**:
- `refreshToken` (string, 可选): 要撤销的刷新令牌

**成功响应** (200):
```json
{
  "success": true,
  "message": "退出登录成功"
}
```

**错误响应**:
- `401` - 访问令牌无效

---

## 验证Token

### GET /auth/verify-token

**描述**: 验证访问令牌是否有效

**请求头**:
```
Authorization: Bearer {accessToken}
```

**成功响应** (200):
```json
{
  "success": true,
  "message": "Token有效",
  "data": {
    "user": {
      "id": 1,
      "username": "john_doe",
      "email": "john@example.com",
      "status": "ACTIVE",
      "aiEnabled": true
    },
    "tokenExpiresAt": "2025-01-15T15:30:00Z",
    "hasPermission": true
  }
}
```

**错误响应**:
- `401` - 令牌无效或已过期

---

## 修改密码

### PUT /auth/change-password

**描述**: 修改当前用户密码

**请求头**:
```
Authorization: Bearer {accessToken}
```

**请求体**:
```json
{
  "currentPassword": "SecurePass123!",
  "newPassword": "NewSecurePass456!"
}
```

**字段说明**:
- `currentPassword` (string, 必填): 当前密码
- `newPassword` (string, 必填): 新密码，8-50个字符，必须包含大小写字母、数字和特殊字符

**成功响应** (200):
```json
{
  "success": true,
  "message": "密码修改成功"
}
```

**错误响应**:
- `400` - 参数验证失败
- `401` - 当前密码错误
- `400` - 新密码与当前密码相同

---

## 请求密码重置

### POST /auth/forgot-password

**描述**: 请求密码重置，发送重置邮件

**请求体**:
```json
{
  "email": "john@example.com"
}
```

**字段说明**:
- `email` (string, 必填): 注册时使用的邮箱地址

**成功响应** (200):
```json
{
  "success": true,
  "message": "密码重置邮件已发送"
}
```

**错误响应**:
- `400` - 参数验证失败
- `404` - 邮箱未注册

---

## 重置密码

### POST /auth/reset-password

**描述**: 使用重置令牌设置新密码

**请求体**:
```json
{
  "token": "reset_token_here",
  "newPassword": "NewSecurePass456!"
}
```

**字段说明**:
- `token` (string, 必填): 邮件中收到的重置令牌
- `newPassword` (string, 必填): 新密码，8-50个字符，必须包含大小写字母、数字和特殊字符

**成功响应** (200):
```json
{
  "success": true,
  "message": "密码重置成功"
}
```

**错误响应**:
- `400` - 参数验证失败
- `400` - 重置令牌无效或已过期
- `400` - 重置令牌已使用

---

## 获取当前用户信息

### GET /auth/me

**描述**: 获取当前登录用户的详细信息

**请求头**:
```
Authorization: Bearer {accessToken}
```

**成功响应** (200):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "username": "john_doe",
      "email": "john@example.com",
      "fullName": "John Doe",
      "status": "ACTIVE",
      "isEmailVerified": true,
      "aiEnabled": true,
      "aiApiKeyQuota": 1000,
      "createdAt": "2025-01-15T10:30:00Z",
      "lastLoginAt": "2025-01-15T14:25:00Z"
    }
  }
}
```

**错误响应**:
- `401` - 令牌无效

---

## 通用错误响应格式

所有错误响应遵循以下格式:

```json
{
  "success": false,
  "message": "错误描述",
  "error": {
    "code": "ERROR_CODE",
    "details": "详细错误信息"
  }
}
```

### 常见HTTP状态码
- `200` - 请求成功
- `400` - 请求参数错误
- `401` - 未认证或令牌无效
- `403` - 权限不足
- `404` - 资源不存在
- `409` - 资源冲突
- `423` - 资源被锁定
- `500` - 服务器内部错误

---

## 数据模型

### User对象
```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "fullName": "John Doe",
  "status": "ACTIVE",
  "isEmailVerified": true,
  "aiEnabled": true,
  "aiApiKeyQuota": 1000,
  "createdAt": "2025-01-15T10:30:00Z",
  "lastLoginAt": "2025-01-15T14:25:00Z"
}
```

### Tokens对象
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600,
  "tokenType": "Bearer"
}
```

---

## 使用说明

### 认证流程
1. 调用 `/auth/login` 获取访问令牌和刷新令牌
2. 在需要认证的API请求头中添加: `Authorization: Bearer {accessToken}`
3. 访问令牌过期后，使用 `/auth/refresh-token` 获取新令牌
4. 退出时调用 `/auth/logout` 撤销令牌

### 密码策略
- 最小长度: 8个字符
- 最大长度: 50个字符
- 必须包含: 大写字母、小写字母、数字、特殊字符
- 示例: `SecurePass123!`

### 令牌有效期
- 访问令牌: 1小时 (3600秒)
- 刷新令牌: 7天 (604800秒)
- 密码重置令牌: 1小时