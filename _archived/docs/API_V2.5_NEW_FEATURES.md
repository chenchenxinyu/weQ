# 七钛空间 v2.5 新功能接口文档

> **适用版本**: 后端 main.py | 前端 code_v2_4_7
> **更新日期**: 2026-05-19
> **说明**: 本文档为前端开发提供完整的接口规范，包含请求/响应格式、字段说明、调用示例

---

## 目录

- [一、功能概述](#一功能概述)
- [二、功能1：修改邮箱](#二功能1修改邮箱)
  - [2.1 接口列表](#21-接口列表)
  - [2.2 数据库变更](#22-数据库变更)
  - [2.3 前端对接要点](#23-前端对接要点)
- [三、功能2：消息推送系统](#三功能2消息推送系统)
  - [3.1 接口列表](#31-接口列表)
  - [3.2 数据库变更](#32-数据库变更)
  - [3.3 消息类型定义](#33-消息类型定义)
  - [3.4 后台管理页面变更](#34-后台管理页面变更)
  - [3.5 前端对接要点](#35-前端对接要点)
- [四、附录：现有消息相关接口（参考）](#四附录现有消息相关接口参考)

---

## 一、功能概述

### 功能1：修改邮箱

**场景**: 用户在「我的」页面可以绑定/修改邮箱地址，用于接收验证码、系统通知等。

**流程**:
```
用户输入新邮箱 → 调用发送验证码接口 → 用户收到邮件 → 输入验证码 → 调用修改邮箱接口 → 更新成功
```

### 功能2：消息推送系统

**场景**: 
- 管理员在后台可主动向单个/批量用户推送通知（港湾回复、活动报名、内测通知等）
- 后台每条消息记录增加「回复」按钮，管理员可直接编辑文字回复
- 用户在小程序端「消息中心」可查看所有收到的推送消息

**流程**:
```
管理员操作: 后台选择用户 → 编辑内容 → 选择消息类型 → 发送推送 → 写入notification表
用户端: 小程序轮询/下拉刷新 → 调用获取通知列表 → 展示消息列表 → 点击查看详情
管理员回复: 消息列表点击「回复」→ 弹窗编辑 → 提交 → 作为新通知推送给对应用户
```

---

## 二、功能1：修改邮箱

### 2.1 接口列表

#### 2.1.1 发送邮箱验证码

```
POST /send_email_verify_code
```

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |
| email | string | 是 | 新邮箱地址 |

**请求示例**:
```json
{
  "qike_id": "R26040002",
  "email": "new@example.com"
}
```

**响应示例 (成功)**:
```json
{
  "code": 0,
  "msg": "验证码已发送",
  "expire_minutes": 10
}
```

**响应示例 (失败)**:
```json
{
  "code": -1,
  "msg": "邮箱格式不正确"
}
```
```json
{
  "code": -1,
  "msg": "该邮箱已被其他账号绑定"
}
```
```json
{
  "code": -1,
  "msg": "发送过于频繁，请60秒后重试"
}
```

---

#### 2.1.2 验证并修改邮箱

```
POST /update_email
```

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |
| email | string | 是 | 新邮箱地址 |
| verify_code | string | 是 | 邮箱收到的验证码(6位数字) |

**请求示例**:
```json
{
  "qike_id": "R26040002",
  "email": "new@example.com",
  "verify_code": "123456"
}
```

**响应示例 (成功)**:
```json
{
  "code": 0,
  "msg": "邮箱修改成功"
}
```

**响应示例 (失败)**:
```json
{
  "code": -1,
  "msg": "验证码错误"
}
```
```json
{
  "code": -1,
  "msg": "验证码已过期，请重新获取"
}
```
```json
{
  "code": -1,
  "msg": "验证码已使用"
}
```

---

#### 2.1.3 获取当前邮箱（已有接口扩展）

```
GET /user_info?qike_id=R26040002
```

**变更说明**: 在现有 `/user_info` 接口的返回数据中新增 `email` 字段。

**返回数据新增字段**:

| 字段名 | 类型 | 说明 |
|--------|------|------|
| email | string | 当前绑定的邮箱，未绑定为空字符串 "" |

**响应示例 (新增部分)**:
```json
{
  "code": 0,
  "data": {
    "nickname": "大萝卜",
    "qike_id": "R26040002",
    "email": "11@qq.com",
    ...其他原有字段不变
  }
}
```

---

### 2.2 数据库变更

#### email_verify_codes 表（已存在，无需新建）

当前表结构已支持邮箱验证码功能：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键 |
| email | varchar(100) | 邮箱地址 |
| code | varchar(10) | 验证码 |
| purpose | varchar(20) | 用途: reset_password / change_email |
| created_at | datetime | 创建时间 |
| expired_at | datetime | 过期时间 |
| is_used | tinyint | 是否已使用: 0未用 1已用 |

**注意**: `purpose` 字段新增 `change_email` 类型值，用于区分密码重置和邮箱修改的验证码。

#### user 表（无结构变更）

`email` 字段已存在，直接 UPDATE 即可。

---

### 2.3 前端对接要点

#### api.js 新增方法

```javascript
// === 邮箱相关 ===

// 发送邮箱验证码（用于修改邮箱）
sendEmailVerifyCode(qikeId, email) {
  return request.post('/send_email_verify_code', {
    qike_id: qikeId,
    email: email
  });
},

// 验证并修改邮箱
updateEmail(qikeId, email, verifyCode) {
  return request.post('/update_email', {
    qike_id: qikeId,
    email: email,
    verify_code: verifyCode
  });
},
```

#### 页面交互建议

**位置**: 「我的」页面 → 「账户设置」区域 → 增加「邮箱」项

**交互流程**:
1. 显示当前邮箱（脱敏显示: `11***@qq.com`），右侧箭头进入编辑页
2. 编辑页: 输入框(新邮箱) + 「获取验证码」按钮(60s倒计时) + 输入框(验证码) + 「确认修改」按钮
3. 成功后 toast 提示 + 返回上一页刷新显示

**校验规则**:
- 邮箱格式正则校验
- 不能与当前邮箱相同
- 验证码6位纯数字
- 60秒内不能重复发送

---

## 三、功能2：消息推送系统

### 3.1 接口列表

#### 3.1.1 管理员：发送推送通知（单发）

```
POST /admin/send_notification
```

**权限**: 需要 admin 登录态 (cookie)

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| qike_ids | string | 是 | 目标用户柒客ID，多个用英文逗号分隔，"all"表示全部用户 |
| title | string | 是 | 通知标题（最多50字） |
| content | string | 是 | 通知正文内容（最多500字） |
| msg_type | string | 是 | 消息类型，见[3.3消息类型定义] |
| related_id | string | 否 | 关联的业务ID（如活动ID、港湾消息ID等） |

**请求示例 (单发)**:
```json
{
  "qike_ids": "R26040002,R26030098",
  "title": "港湾回复通知",
  "content": "您好，关于您提交的情绪疏导咨询，我们已为您安排了专业咨询师...",
  "msg_type": "harbor_reply",
  "related_id": "MSG_001"
}
```

**请求示例 (群发全体)**:
```json
{
  "qike_ids": "all",
  "title": "系统维护通知",
  "content": "系统将于今晚22:00-23:00进行升级维护，届时将暂停服务...",
  "msg_type": "system_notify"
}
```

**响应示例 (成功)**:
```json
{
  "code": 0,
  "msg": "推送成功",
  "data": {
    "sent_count": 2,
    "notification_id": "NOTIFY_20260519001"
  }
}
```

---

#### 3.1.2 管理员：回复消息（从后台消息列表触发）

```
POST /admin/reply_notification
```

**权限**: 需要 admin 登录态 (cookie)

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| original_notify_id | int | 是 | 原始通知/消息的ID（来自notification表或message表） |
| target_qike_id | string | 是 | 回复目标用户的柒客ID |
| content | string | 是 | 回复内容（最多500字） |

**请求示例**:
```json
{
  "original_notify_id": 15,
  "target_qike_id": "R26040002",
  "content": "感谢您的反馈，关于您提到的问题我们已经处理完成..."
}
```

**响应示例 (成功)**:
```json
{
  "code": 0,
  "msg": "回复已发送",
  "data": {
    "reply_id": "NOTIFY_20260519002"
  }
}
```

---

#### 3.1.3 用户端：获取通知列表

```
POST /get_notifications
```

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |
| msg_type | string | 否 | 筛选消息类型，空字符串表示全部 |
| page | int | 否 | 页码，默认1 |
| page_size | int | 否 | 每页条数，默认20 |

**请求示例**:
```json
{
  "qike_id": "R26040002",
  "msg_type": "",
  "page": 1,
  "page_size": 20
}
```

**响应示例 (成功)**:
```json
{
  "code": 0,
  "notifications": [
    {
      "notify_id": 15,
      "msg_type": "harbor_reply",
      "type_icon": "💬",
      "type_name": "港湾回复",
      "title": "港湾回复通知",
      "content": "您好，关于您提交的情绪疏导咨询...",
      "is_read": false,
      "created_at": "2026-05-19 09:00:00",
      "related_id": "MSG_001"
    },
    {
      "notify_id": 14,
      "msg_type": "activity_notice",
      "type_icon": "📅",
      "type_name": "活动通知",
      "title": "线下活动报名开启",
      "content": "七钛空间首次线下见面会将于本周六举办...",
      "is_read": true,
      "created_at": "2026-05-18 15:30:00",
      "related_id": "ACT_003"
    },
    {
      "notify_id": 13,
      "msg_type": "system_notify",
      "type_icon": "🔔",
      "type_name": "系统通知",
      "title": "内测版本更新",
      "content": "v2.5版本已发布，新增邮箱修改和消息推送功能...",
      "is_read": true,
      "created_at": "2026-05-17 10:00:00",
      "related_id": ""
    }
  ],
  "total": 25,
  "page": 1,
  "has_more": true
}
```

**notifications 数组中每个对象的字段说明**:

| 字段名 | 类型 | 说明 |
|--------|------|------|
| notify_id | int | 通知ID |
| msg_type | string | 消息类型标识 |
| type_icon | string | 类型对应的emoji图标 |
| type_name | string | 类型的中文名称 |
| title | string | 通知标题 |
| content | string | 通知正文 |
| is_read | bool | 是否已读 |
| created_at | string | 创建时间 格式: YYYY-MM-DD HH:mm:ss |
| related_id | string | 关联业务ID |

---

#### 3.1.4 用户端：获取未读通知数量

```
POST /get_notification_unread_count
```

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |

**请求示例**:
```json
{
  "qike_id": "R26040002"
}
```

**响应示例**:
```json
{
  "code": 0,
  "unread_count": 3
}
```

---

#### 3.1.5 用户端：标记通知为已读

```
POST /mark_notification_read
```

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |
| notify_id | int | 是 | 通知ID |

**请求示例**:
```json
{
  "qike_id": "R26040002",
  "notify_id": 15
}
```

**响应示例**:
```json
{
  "code": 0,
  "msg": "已标记为已读"
}
```

---

#### 3.1.6 用户端：标记全部已读

```
POST /mark_all_notifications_read
```

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |

**请求示例**:
```json
{
  "qike_id": "R26040002"
}
```

**响应示例**:
```json
{
  "code": 0,
  "msg": "已全部标记为已读",
  "marked_count": 5
}
```

---

#### 3.1.7 用户端：删除通知

```
POST /delete_notification
```

**请求参数**:

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |
| notify_id | int | 是 | 通知ID |

**响应示例**:
```json
{
  "code": 0,
  "msg": "删除成功"
}
```

---

### 3.2 数据库变更

#### 新建 notification 表

```sql
CREATE TABLE IF NOT EXISTS notification (
    id INT AUTO_INCREMENT PRIMARY KEY,
    notify_id VARCHAR(50) UNIQUE NOT NULL,
    qike_id VARCHAR(50) NOT NULL COMMENT '接收者柒客ID',
    from_type ENUM('admin','system','auto') DEFAULT 'admin' COMMENT '发送来源',
    msg_type VARCHAR(30) NOT NULL COMMENT '消息类型',
    title VARCHAR(100) NOT NULL COMMENT '标题',
    text_content TEXT COMMENT '正文内容',
    is_read TINYINT DEFAULT 0 COMMENT '是否已读 0未读 1已读',
    related_id VARCHAR(50) DEFAULT '' COMMENT '关联业务ID',
    reply_to_id INT DEFAULT NULL COMMENT '回复的原通知ID，NULL表示非回复',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    read_at DATETIME DEFAULT NULL COMMENT '阅读时间',
    INDEX idx_qike_id (qike_id),
    INDEX idx_msg_type (msg_type),
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at),
    INDEX idx_reply_to (reply_to_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户通知推送表';
```

**字段说明**:

| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 自增主键 |
| notify_id | varchar(50) | 唯一通知编号，格式: NOTIFY_YYYYMMDD + 序号 |
| qike_id | varchar(50) | 接收通知的用户柒客ID |
| from_type | enum | admin=管理员手动 / system=系统自动 / auto=业务自动触发 |
| msg_type | varchar(30) | 消息类型，见下方类型定义 |
| title | varchar(100) | 通知标题 |
| text_content | text | 正文内容 |
| is_read | tinyint | 0=未读, 1=已读 |
| related_id | varchar(50) | 关联的业务ID（如活动ID、举报ID等） |
| reply_to_id | int | 如果是回复消息，这里存原始通知的id；NULL表示原始通知 |
| created_at | datetime | 创建时间 |
| read_at | datetime | 用户阅读的时间 |

---

### 3.3 消息类型定义

| msg_type 值 | 中文名 | icon | 使用场景 |
|-------------|--------|------|----------|
| `system_notify` | 系统通知 | 🔔 | 系统公告、维护通知、版本更新等 |
| `harbor_reply` | 港湾回复 | 💬 | 管理员对港湾咨询的回复 |
| `activity_notice` | 活动通知 | 📅 | 活动报名确认、活动开始提醒、活动变更 |
| `beta_notice` | 内测通知 | 🧪 | 内测资格通知、内测版本更新 |
| `points_change` | 积分变动 | 💰 | 积分发放、扣除、奖励到账 |
| `member_notice` | 会员通知 | 👑 | 会员开通、续费、到期提醒 |
| `report_result` | 举报结果 | 📋 | 举报处理结果反馈 |
| `volunteer_result` | 志愿者审核 | 🙋 | 志愿者申请审核通过/拒绝 |
| `feedback_reply` | 共创反馈回复 | 💡 | 对共创建议的官方回复 |
| `other` | 其他 | 📌 | 未分类通知 |

**前端展示时根据 msg_type 匹配对应的 type_icon 和 type_name**

---

### 3.4 后台管理页面变更

#### 3.4.1 新增：通知推送管理页

**路由**: `GET /admin/notifications`

**页面功能**:
- 顶部操作区: 「发送新通知」按钮
- 发送弹窗表单:
  ```
  ┌─────────────────────────────────────┐
  │  发送新通知                          │
  ├─────────────────────────────────────┤
  │  接收用户: [搜索选择用户 / 全体用户 ▼] │
  │  消息类型: [港湾回复 ▼]              │
  │  标题:   [________________]          │
  │  内容:   [________________]          │
  │          [________________]          │
  │          [________________]          │
  │           [取消]  [发送]              │
  └─────────────────────────────────────┘
  ```

- 列表展示所有已发送的通知:
  | ID | 接收用户 | 类型 | 标题 | 内容摘要 | 时间 | 已读状态 | 操作 |
  |----|---------|------|------|----------|------|----------|------|

- 每行操作列: 「查看详情」「回复」

#### 3.4.2 改造：消息管理页增强

**路由**: `GET /admin/messages` (已有，需增强)

**变更点**:
- 在现有的 message 表列表中，每行增加「回复」按钮
- 点击「回复」弹出轻量弹窗:
  ```
  ┌──────────────────────────────────┐
  │  回复给: R26040002 (大萝卜)       │
  ├──────────────────────────────────┤
  │  回复内容:                        │
  │  [____________________________] │
  │  [____________________________] │
  │           [取消]  [发送回复]       │
  └──────────────────────────────────┘
  ```
- 回复后自动向对应用户推送一条 `harbor_reply` 或 `reply` 类型的 notification

#### 3.4.3 改造：举报管理页增强

**路由**: `GET /admin/reports` (已有，需增强)

**变更点**: 
- 待处理的举报行增加「处理并回复」按钮
- 处理时可填写处理结果，自动以 `report_result` 类型通知用户

#### 3.4.4 改造：志愿者管理页增强

**路由**: `GET /admin/volunteers` (已有，需增强)

**变更点**:
- 审核通过/拒绝时，可选填附言，自动以 `volunteer_result` 类型通知用户

#### 3.4.5 导航栏新增入口

后台左侧导航栏新增菜单项:
```
📢 通知推送管理     → /admin/notifications   (新增)
```

原有菜单保持不变:
```
👥 用户管理         → /admin/users
💰 支付记录         → /admin/payments  
💬 消息管理         → /admin/messages  (增强)
🚨 举报管理         → /admin/reports   (增强)
🙋 志愿者管理       → /admin/volunteers (增强)
💡 共创反馈         → /admin/feedback
🎯 七钛人生系统     → /admin/system_activity
```

---

### 3.5 前端对接要点

#### api.js 新增方法

```javascript
// === 消息通知相关 ===

// 获取通知列表
getNotifications(qikeId, msgType = '', page = 1, pageSize = 20) {
  return request.post('/get_notifications', {
    qike_id: qikeId,
    msg_type: msgType,
    page: page,
    page_size: pageSize
  }, { showLoading: false });
},

// 获取未读通知数量
getNotificationUnreadCount(qikeId) {
  return request.post('/get_notification_unread_count', {
    qike_id: qikeId
  }, { showLoading: false });
},

// 标记单条通知已读
markNotificationRead(qikeId, notifyId) {
  return request.post('/mark_notification_read', {
    qike_id: qikeId,
    notify_id: notifyId
  }, { showLoading: false });
},

// 标记全部已读
markAllNotificationsRead(qikeId) {
  return request.post('/mark_all_notifications_read', {
    qike_id: qikeId
  }, { showLoading: false });
},

// 删除通知
deleteNotification(qikeId, notifyId) {
  return request.post('/delete_notification', {
    qike_id: qikeId,
    notify_id: notifyId
  }, { showLoading: false });
},
```

#### 页面/组件建议

**A. 消息中心页面 (新增页面)**

路径建议: `pages/message-center/message-center`

**页面结构**:
```
┌─────────────────────────────────┐
│  🔔 消息中心            全部已读  │
├─────────────────────────────────┤
│  Tab: 全部 | 港湾 | 活动 | 系统  │
├─────────────────────────────────┤
│                                 │
│  ┌───────────────────────────┐  │
│  │ 💬 [未读] 港湾回复通知    │  │
│  │ 您好，关于您提交的情绪...  │  │
│  │              2026-05-19   │  │
│  └───────────────────────────┘  │
│                                 │
│  ┌───────────────────────────┐  │
│  │ 📅 [已读] 活动通知        │  │
│  │ 七钛空间首次线下见面会...  │  │
│  │              2026-05-18   │  │
│  └───────────────────────────┘  │
│                                 │
│  ... 下拉加载更多               │
└─────────────────────────────────┘
```

**核心逻辑**:
1. `onShow` 时调用 `getNotificationUnreadCount()` 更新 tabBar badge
2. `onPullDownRefresh` 时刷新列表
3. 点击消息卡片可跳转详情页（或展开查看完整内容）
4. 已读/未读样式区分（未读加粗+蓝点标识）
5. 顶部 Tab 按 msg_type 过滤

**B. tabBar 角标 (badge)**

在 `app.js` 的全局数据或首页 `onShow` 中:
```javascript
// 定期轮询未读数（建议间隔30s）
API.getNotificationUnreadCount(qikeId).then(res => {
  if (res.code === 0 && res.unread_count > 0) {
    wx.setTabBarBadge({
      index: 2, // 消息tab的位置索引
      text: res.unread_count > 99 ? '99+' : String(res.unread_count)
    });
  } else {
    wx.removeTabBarBadge({ index: 2 });
  }
});
```

**C. 消息类型筛选Tab配置**

```javascript
const MSG_TABS = [
  { type: '', name: '全部' },
  { type: 'harbor_reply', name: '港湾' },
  { type: 'activity_notice', name: '活动' },
  { type: 'system_notify', name: '系统' },
  { type: 'beta_notice', name: '内测' },
  { type: 'points_change', name: '积分' },
];
```

**D. 消息卡片 WXML 示例**

```xml
<view class="msg-item {{item.is_read ? '' : 'unread'}}" bindtap="onMsgTap">
  <view class="msg-icon">{{item.type_icon}}</view>
  <view class="msg-body">
    <view class="msg-header">
      <text class="msg-type">{{item.type_name}}</text>
      <text class="msg-time">{{item.created_at}}</text>
    </view>
    <view class="msg-title">{{item.title}}</view>
    <view class="msg-content">{{item.content}}</view>
  </view>
  <view wx:if="{{!item.is_read}}" class="unread-dot"></view>
</view>
```

---

## 四、附录：现有消息相关接口（参考）

以下为当前已有的消息相关接口，新功能与其并存但不冲突：

| 接口 | 方法 | 说明 | 状态 |
|------|------|------|------|
| `/send_harbor_message` | POST | 用户发送港湾咨询 | ✅ 保留 |
| `/send_reply_message` | POST | 管理员回复港湾消息(写message表) | ✅ 保留 |
| `/get_messages` | POST | 用户获取消息列表(读message表) | ✅ 保留 |
| `/get_unread_count` | POST | 获取未读消息数(message表) | ✅ 保留 |
| `/mark_read` | POST | 标记消息已读(message表) | ✅ 保留 |
| `/admin/messages` | GET | 后台消息管理页 | ✅ 增强(加回复按钮) |

**新旧关系说明**:
- `message` 表: 存储用户主动发起的港湾咨询及回复（双向对话性质）
- `notification` 表 (新增): 存储系统/管理员主动推送的通知（单向广播性质）
- 两套系统并行，前端「消息中心」页面可将两者合并展示，或分Tab展示

---

## 五、联调注意事项

### 后端待实现清单

- [ ] `POST /send_email_verify_code` — 发送邮箱验证码
- [ ] `POST /update_email` — 验证码校验+更新邮箱
- [ ] `GET /user_info` — 返回值增加 email 字段
- [ ] `POST /admin/send_notification` — 管理员发送通知
- [ ] `POST /admin/reply_notification` — 管理员回复通知
- [ ] `POST /get_notifications` — 用户获取通知列表
- [ ] `POST /get_notification_unread_count` — 未读数量
- [ ] `POST /mark_notification_read` — 标记已读
- [ ] `POST /mark_all_notifications_read` — 全部已读
- [ ] `POST /delete_notification` — 删除通知
- [ ] `GET /admin/notifications` — 通知管理后台页
- [ ] 建表 `notification`
- [ ] 增强现有 admin pages (messages/reports/volunteers 加回复按钮)

### 前端待实现清单

- [ ] api.js 新增上述方法
- [ ] 新建消息中心页面 (`pages/message-center`)
- [ ] 「我的」页面增加邮箱修改入口
- [ ] 邮箱修改页面（含验证码流程）
- [ ] tabBar badge 未读数展示
- [ ] 消息列表页（下拉刷新、上拉加载、Tab筛选）
- [ ] 消息卡片组件（已读/未读样式区分）

### 联调顺序建议

1. **先改邮箱功能**（独立，依赖少）:
   - 后端实现 2个接口 → 前端对接 → 测试验证
   
2. **再搞消息推送**（稍复杂）:
   - 后端建表 + 实现 admin 发送接口 → 前端做消息中心页面
   - 后端增强 admin 页面回复按钮 → 前端测试接收
   - 最后联调未读角标、已读状态同步
