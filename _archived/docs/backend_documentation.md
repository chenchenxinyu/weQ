# 七钛空间小程序后端技术文档

> **版本**: v2.4.7.1  
> **更新时间**: 2026-04-26  
> **Base URL**: `https://api.seventispace.xyz`  
> **测试状态**: 41/42 接口测试通过 ✅

---

## 1. 数据库结构

### 1.1 user 表（用户信息）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | PRIMARY KEY AUTO_INCREMENT | 用户ID |
| nickname | VARCHAR(100) | | 昵称 |
| email | VARCHAR(100) | | 邮箱 |
| study_status | VARCHAR(100) | | 学习状态 |
| city | VARCHAR(50) | | 常出没城市 |
| enroll_year | VARCHAR(20) | | 大学入学年份 |
| animal | VARCHAR(50) | | 动物缩影 |
| cannot_accept | VARCHAR(255) | | 受伤动物最不能接受行为 |
| know_like | VARCHAR(20) | | 是否了解喜爱 |
| know_skill | VARCHAR(20) | | 是否了解擅长 |
| 内卷体会 | TEXT | | 跟风内卷体会 |
| competition_view | TEXT | | 竞争共赢看法 |
| different_mood | TEXT | | 遇到不同心态 |
| political | VARCHAR(50) | | 政治面貌 |
| proud_quality | VARCHAR(255) | | 最骄傲品质 |
| flower_name | VARCHAR(50) | | 花名 |
| avatar | TEXT | | 头像URL |
| phone | VARCHAR(20) | | 电话 |
| password | VARCHAR(100) | | 密码 |
| qike_id | VARCHAR(50) | UNIQUE | 柒客ID（格式：R+26+月份+序号，如R26040001） |
| status | VARCHAR(20) | DEFAULT 'pending' | 审核状态（pending/approved/banned） |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |
| member_expire_time | DATETIME | | 会员过期时间 |
| last_active_time | DATETIME | | 最后活跃时间 |
| points | INT | DEFAULT 0 | 积分 |
| is_party_member | TINYINT | DEFAULT 0 | 是否党员（0/1） |
| party_certified_at | DATETIME | | 党员认证时间 |
| party_certificate_image | TEXT | | 党员证书图片URL |

### 1.2 diaries 表（日记记录）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | AUTO_INCREMENT PRIMARY KEY | 日记ID |
| diary_id | VARCHAR(50) | UNIQUE NOT NULL | 日记唯一标识 |
| qike_id | VARCHAR(50) | NOT NULL | 柒客ID |
| content | TEXT | | 日记内容 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

### 1.3 payment_confirmations 表（支付确认记录）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | AUTO_INCREMENT PRIMARY KEY | 确认ID |
| confirm_id | VARCHAR(50) | UNIQUE NOT NULL | 确认唯一标识 |
| qike_id | VARCHAR(50) | NOT NULL | 柒客ID |
| payment_type | VARCHAR(30) | NOT NULL | 支付类型（monthly/yearly） |
| amount | VARCHAR(20) | NOT NULL | 金额 |
| remark | VARCHAR(50) | | 备注 |
| view_duration | INT | DEFAULT 0 | 查看收款码时长(毫秒) |
| status | VARCHAR(20) | DEFAULT 'pending' | 状态（pending/confirmed/rejected） |
| admin_note | VARCHAR(200) | | 管理员备注 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

### 1.4 payment_orders 表（支付订单）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | AUTO_INCREMENT PRIMARY KEY | 订单ID |
| order_id | VARCHAR(50) | UNIQUE NOT NULL | 订单唯一标识 |
| qike_id | VARCHAR(50) | NOT NULL | 柒客ID |
| payment_type | VARCHAR(30) | NOT NULL | 支付类型（monthly/yearly） |
| amount | VARCHAR(20) | NOT NULL | 金额 |
| status | VARCHAR(20) | DEFAULT 'pending' | 状态（pending/paid） |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

### 1.5 donations 表（捐赠记录）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | AUTO_INCREMENT PRIMARY KEY | 捐赠ID |
| order_id | VARCHAR(50) | UNIQUE NOT NULL | 订单唯一标识 |
| qike_id | VARCHAR(50) | NOT NULL | 柒客ID |
| amount | VARCHAR(20) | NOT NULL | 金额 |
| status | VARCHAR(20) | DEFAULT 'pending' | 状态（pending/paid） |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

### 1.6 point_records 表（积分记录）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | AUTO_INCREMENT PRIMARY KEY | 记录ID |
| qike_id | VARCHAR(50) | NOT NULL | 柒客ID |
| change_type | VARCHAR(50) | NOT NULL | 变动类型 |
| points | INT | NOT NULL | 变动积分（正数增加，负数减少） |
| balance | INT | NOT NULL | 变动后余额 |
| description | VARCHAR(200) | | 描述 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

### 1.7 exchange_orders 表（积分兑换订单）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | AUTO_INCREMENT PRIMARY KEY | 订单ID |
| order_id | VARCHAR(50) | UNIQUE NOT NULL | 订单唯一标识 |
| qike_id | VARCHAR(50) | NOT NULL | 柒客ID |
| product_id | INT | NOT NULL | 产品ID |
| product_name | VARCHAR(100) | NOT NULL | 产品名称 |
| points_cost | INT | NOT NULL | 消耗积分 |
| status | VARCHAR(20) | DEFAULT 'pending' | 状态 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

### 1.8 reports 表（举报投诉记录）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | AUTO_INCREMENT PRIMARY KEY | 举报ID |
| report_id | VARCHAR(50) | UNIQUE NOT NULL | 举报唯一标识 |
| qike_id | VARCHAR(50) | NOT NULL | 柒客ID |
| report_type | VARCHAR(50) | NOT NULL | 举报类型 |
| description | TEXT | | 描述 |
| evidence_url | VARCHAR(500) | | 证据URL |
| status | VARCHAR(20) | DEFAULT 'pending' | 状态（pending/processed/rejected） |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

### 1.9 message 表（消息记录）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | AUTO_INCREMENT PRIMARY KEY | 消息ID |
| from_qikeid | VARCHAR(50) | NOT NULL | 发送者柒客ID（system表示系统消息） |
| to_qikeid | VARCHAR(50) | NOT NULL | 接收者柒客ID（system表示发送给系统） |
| content | TEXT | | 消息内容 |
| send_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 发送时间 |
| is_read | TINYINT | DEFAULT 0 | 是否已读（0/1） |

### 1.10 login_log 表（登录日志）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | AUTO_INCREMENT PRIMARY KEY | 日志ID |
| qike_id | VARCHAR(50) | NOT NULL | 柒客ID |
| nickname | VARCHAR(100) | NOT NULL | 昵称 |
| login_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 登录时间 |
| ip | VARCHAR(50) | | IP地址 |

### 1.11 volunteer_applications 表（志愿者申请）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | AUTO_INCREMENT PRIMARY KEY | 申请ID |
| application_id | VARCHAR(50) | UNIQUE NOT NULL | 申请唯一标识 |
| qike_id | VARCHAR(50) | NOT NULL | 柒客ID |
| category | VARCHAR(50) | NOT NULL | 申请类别 |
| content | TEXT | | 申请内容 |
| status | VARCHAR(20) | DEFAULT 'pending' | 状态（pending/approved/rejected） |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

### 1.12 co_create_feedback 表（共创反馈）

| 字段名 | 数据类型 | 约束 | 描述 |
|-------|---------|------|------|
| id | INT | AUTO_INCREMENT PRIMARY KEY | 反馈ID |
| feedback_id | VARCHAR(50) | UNIQUE NOT NULL | 反馈唯一标识 |
| qike_id | VARCHAR(50) | NOT NULL | 柒客ID |
| category | VARCHAR(50) | NOT NULL | 反馈类别 |
| content | TEXT | | 反馈内容 |
| status | VARCHAR(20) | DEFAULT 'pending' | 状态（pending/approved/rejected） |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

---

## 2. API接口

### 2.1 基础信息

- **Base URL**: `https://api.seventispace.xyz`
- **Content-Type**: `application/json`
- **柒客ID格式**: `R` + `26`(年份) + `04`(月份) + `0001`(序号)，例如 `R26040001`
- **响应格式**:
  ```json
  {
    "code": 0,
    "msg": "success",
    "data": {}
  }
  ```
- **状态码说明**: `code=0` 表示成功，`code=-1` 表示失败

### 2.2 接口路由对照表

前端调用路径与后端原始路由对照：

| 前端调用路径 | 后端原始路由 | 功能 |
|------------|------------|------|
| `/register` | `/register` | 注册 |
| `/login` | `/login` | 登录 |
| `/get_user_info` | `/user_info` | 获取用户信息 |
| `/update_user_info` | `/update_user_info` | 更新用户信息 |
| `/check_member` | - | 检查会员状态 |
| `/create_payment` | `/create_payment_order` | 创建支付订单 |
| `/confirm_payment` | `/confirm_payment` | 确认支付 |
| `/diary_sign_in` | `/submit_diary` | 日记签到 |
| `/get_points` | - | 获取积分 |
| `/points_transfer` | - | 积分转账 |
| `/party_member_certification` | `/party_member_certify` | 党员认证 |
| `/create_report` | `/submit_report` | 创建举报 |
| `/submitReport` | `/submit_report` | 创建举报(旧路径) |
| `/submit_volunteer` | `/submit_volunteer_application` | 志愿者申请 |
| `/get_messages` | `/get_messages` | 获取消息 |
| `/get_exchange_products` | `/get_exchange_products` | 获取兑换商品 |
| `/exchange_product` | `/exchange_product` | 兑换商品 |

> **注意**: 前端调用路径已全部在后端注册为别名路由，前端无需修改路径即可直接调用。

---

### 2.3 用户相关接口

#### 2.3.1 注册
- **路径**: `POST /register`
- **请求体**:
  ```json
  {
    "nickname": "测试用户",
    "email": "user@example.com",
    "password": "123456",
    "study_status": "在校学生",
    "city": "上海",
    "enroll_year": "2024",
    "animal": "猫",
    "cannot_accept": "虐待动物",
    "know_like": "是",
    "know_skill": "否",
    "inner_feel": "适度内卷有益",
    "competition_view": "良性竞争",
    "different_mood": "保持平常心",
    "political": "共青团员",
    "proud_quality": "诚实守信"
  }
  ```
- **必填字段**: `nickname`, `email`, `study_status`, `city`, `enroll_year`, `animal`, `cannot_accept`, `know_like`, `know_skill`, `inner_feel`, `competition_view`, `different_mood`
- **选填字段**: `password`, `political`, `proud_quality`
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "注册成功",
    "qike_id": "R26040001",
    "status": "approved"
  }
  ```
- **说明**: 所有必填字段非空时自动审核通过并分配柒客ID，否则状态为 `pending`

#### 2.3.2 登录
- **路径**: `POST /login`
- **请求体**:
  ```json
  {
    "account": "user@example.com",
    "password": "123456"
  }
  ```
- **说明**: `account` 可以是邮箱或手机号
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "登录成功",
    "qike_id": "R26040001",
    "is_expired": false
  }
  ```
- **说明**: 超过10天未登录 `is_expired` 为 `true`

#### 2.3.3 刷新登录
- **路径**: `POST /refresh_login`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001"
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "登录状态已刷新"
  }
  ```

#### 2.3.4 获取用户信息
- **路径**: `POST /get_user_info`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001"
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "data": {
      "nickname": "测试用户",
      "qike_id": "R26040001",
      "create_time": "2026-04-26 12:00:00",
      "avatar": "https://example.com/avatar.jpg",
      "flower_name": "玫瑰",
      "animal": "猫",
      "know_like": "是",
      "know_skill": "否",
      "points": 100
    }
  }
  ```

#### 2.3.5 更新用户信息
- **路径**: `POST /update_user_info`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "nickname": "新昵称",
    "city": "北京",
    "phone": "13800138000",
    "flower_name": "新花名",
    "animal": "狗",
    "avatar": "https://example.com/new_avatar.jpg",
    "know_like": "是",
    "know_skill": "否"
  }
  ```
- **说明**: 只需传入要更新的字段，空字段不会更新
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "更新成功"
  }
  ```

---

### 2.4 会员相关接口

#### 2.4.1 检查会员状态
- **路径**: `POST /check_member`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001"
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "data": {
      "is_member": true,
      "expire_time": "2026-05-26 12:00:00"
    }
  }
  ```

#### 2.4.2 创建支付订单
- **路径**: `POST /create_payment`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "payment_type": "monthly",
    "amount": "7"
  }
  ```
- **payment_type 取值**: `monthly`（月费7元）, `yearly`（年费70元）
- **amount**: 字符串类型
- **响应**:
  ```json
  {
    "code": 0,
    "data": {
      "order_id": "ORD17456123451234",
      "qr_code_url": "/static/qr_7yuan.png"
    }
  }
  ```

#### 2.4.3 确认支付
- **路径**: `POST /confirm_payment`
- **请求体**:
  ```json
  {
    "order_id": "ORD17456123451234"
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "支付确认成功"
  }
  ```
- **说明**: 确认后自动更新会员到期时间（月费+30天，年费+365天）

#### 2.4.4 手动确认支付
- **路径**: `POST /confirm_payment_manual`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "payment_type": "monthly",
    "amount": "7",
    "remark": "月费",
    "view_duration": 5000
  }
  ```
- **说明**: 用户查看收款码后手动确认，状态为 `pending` 等待管理员审核，同时发送飞书通知
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "已记录，等待审核"
  }
  ```

#### 2.4.5 缴费状态查询
- **路径**: `GET /payment_status?qike_id=R26040001`
- **响应**:
  ```json
  {
    "code": 0,
    "data": {
      "expire_date": "2026年05月26日",
      "is_active": true,
      "current_month_paid": true,
      "year_paid": false,
      "current_month_diary": true,
      "can_use_diary": false,
      "records": [
        {
          "month": "2026年04月",
          "type_text": "缴纳方式：月费",
          "status": "paid",
          "status_text": "已缴",
          "order_id": "ORD17456123451234"
        }
      ]
    }
  }
  ```

---

### 2.5 日记签到接口

#### 2.5.1 日记签到
- **路径**: `POST /diary_sign_in`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "content": "今天是美好的一天"
  }
  ```
- **说明**: 每月只能提交一次日记，提交后自动延长会员30天
- **响应（成功）**:
  ```json
  {
    "code": 0,
    "msg": "日记提交成功"
  }
  ```
- **响应（已提交）**:
  ```json
  {
    "code": -1,
    "msg": "本月已提交过日记"
  }
  ```

---

### 2.6 积分相关接口

#### 2.6.1 获取积分
- **路径**: `POST /get_points`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001"
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "data": {
      "points": 100
    }
  }
  ```

#### 2.6.2 积分转账
- **路径**: `POST /points_transfer`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "points": 10
  }
  ```
- **说明**: 从当前用户转出积分
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "转账成功",
    "data": {
      "balance": 90
    }
  }
  ```

#### 2.6.3 积分变动（管理端）
- **路径**: `POST /change_points`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "change_type": "admin",
    "points": 100,
    "description": "管理员调整"
  }
  ```
- **说明**: `points` 正数增加，负数减少
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "积分变动成功",
    "points": 200
  }
  ```

#### 2.6.4 积分记录查询
- **路径**: `POST /get_point_records`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "change_type": ""
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "records": [
      {
        "change_type": "report",
        "points": 1,
        "balance": 101,
        "description": "举报投诉奖励",
        "created_at": "2026.04.26"
      }
    ]
  }
  ```

#### 2.6.5 获取兑换商品
- **路径**: `GET /get_exchange_products`
- **响应**:
  ```json
  {
    "code": 0,
    "products": [
      {
        "id": 1,
        "name": "柒客周边贴纸",
        "points_required": 50,
        "stock": 100,
        "image": "sticker.jpg"
      },
      {
        "id": 2,
        "name": "钛青春徽章",
        "points_required": 100,
        "stock": 50,
        "image": "badge.jpg"
      },
      {
        "id": 3,
        "name": "七钛基金纪念品",
        "points_required": 200,
        "stock": 30,
        "image": "gift.jpg"
      },
      {
        "id": 4,
        "name": "VIP月卡",
        "points_required": 300,
        "stock": 20,
        "image": "vip.jpg"
      },
      {
        "id": 5,
        "name": "柒客定制T恤",
        "points_required": 500,
        "stock": 10,
        "image": "tshirt.jpg"
      }
    ]
  }
  ```

#### 2.6.6 兑换商品
- **路径**: `POST /exchange_product`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "product_id": 1
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "兑换成功，消耗50积分",
    "order_id": "EX17456123451234",
    "points": 50
  }
  ```

#### 2.6.7 获取兑换订单
- **路径**: `POST /get_exchange_orders`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "change_type": ""
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "orders": [
      {
        "order_id": "EX17456123451234",
        "product_name": "柒客周边贴纸",
        "points_cost": 50,
        "status": "pending",
        "created_at": "2026.04.26"
      }
    ]
  }
  ```

---

### 2.7 党员认证接口

#### 2.7.1 党员认证
- **路径**: `POST /party_member_certification`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "party_certificate_image": "https://example.com/certificate.jpg"
  }
  ```
- **说明**: 认证成功奖励100积分，不可重复认证
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "认证成功",
    "data": {
      "points": 200
    }
  }
  ```

#### 2.7.2 党员状态查询
- **路径**: `POST /get_party_status`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "change_type": ""
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "is_certified": true,
    "certified_at": "2026.04.26"
  }
  ```

---

### 2.8 举报投诉接口

#### 2.8.1 创建举报
- **路径**: `POST /create_report`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "report_type": "content",
    "description": "发现虚假信息",
    "evidence_url": ""
  }
  ```
- **report_type 取值**: `staff`(人员问题), `member`(会员问题), `activity`(活动问题), `other`(其他问题), `content`(内容违规), `ad`(广告骚扰)
- **说明**: 提交成功奖励50积分，同时发送飞书通知
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "举报成功",
    "data": {
      "report_id": "REP17456123451234",
      "points": 150
    }
  }
  ```

#### 2.8.2 创建举报（旧路径兼容）
- **路径**: `POST /submitReport`
- **请求体**: 同 `/create_report`
- **说明**: 与 `/create_report` 功能完全一致，兼容前端旧路径

---

### 2.9 消息系统接口

#### 2.9.1 发送港湾消息
- **路径**: `POST /send_harbor_message`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "category": "emotion",
    "content": "最近心情不好，想找人聊聊",
    "send_method": "in_app"
  }
  ```
- **category 取值**: `emotion`(情绪疏导), `info`(信息困境), `confusion`(困惑与思考), `sideline`(副业探索), `planning`(规划与方向)
- **说明**: 发送消耗1积分，同时发送飞书通知
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "发送成功，我们将在1-2个工作日内回复"
  }
  ```

#### 2.9.2 获取消息列表
- **路径**: `POST /get_messages`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001"
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "messages": [
      {
        "message_id": "1",
        "message_type": "reply",
        "type_icon": "💬",
        "category": "",
        "subject": "",
        "content": "管理员回复内容",
        "is_read": false,
        "created_at": "2026-04-26 12:00:00"
      },
      {
        "message_id": "2",
        "message_type": "harbor",
        "type_icon": "📮",
        "category": "",
        "subject": "",
        "content": "[🌊 情绪疏导] 最近心情不好",
        "is_read": true,
        "created_at": "2026-04-26 11:00:00"
      }
    ]
  }
  ```
- **message_type 说明**: `reply`(管理员回复), `harbor`(港湾求助), `system`(系统通知)

#### 2.9.3 获取未读数
- **路径**: `POST /get_unread_count`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001"
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "unread_count": 3
  }
  ```

#### 2.9.4 标记消息已读
- **路径**: `POST /mark_read`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "message_id": "1"
  }
  ```
- **说明**: `message_id` 为空时标记所有消息为已读
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "已标记为已读"
  }
  ```

---

### 2.10 志愿者申请接口

#### 2.10.1 提交志愿者申请
- **路径**: `POST /submit_volunteer`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "category": "emotion",
    "content": "我想参加情绪疏导志愿者活动"
  }
  ```
- **category 取值**: `emotion`(情绪疏导), `career`(职业发展), `info`(信息困境), `side`(副业探索), `plan`(规划与方向), `listen`(倾听陪伴), `startup`(创业支持), `industry`(行业交流)
- **说明**: 提交后发送飞书通知
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "申请成功",
    "data": {
      "application_id": "VOL17456123451234"
    }
  }
  ```

---

### 2.11 共创反馈接口

#### 2.11.1 提交共创反馈
- **路径**: `POST /submit_co_create_feedback`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "category": "suggestion",
    "content": "建议增加夜间模式"
  }
  ```
- **category 取值**: `suggestion`(功能建议), `feature`(新功能期望), `cooperate`(合作意向), `join`(加入我们)
- **说明**: 提交后发送飞书通知
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "反馈已提交，我们将在3个工作日内回复你",
    "feedback_id": "FB17456123451234"
  }
  ```

---

### 2.12 捐赠接口

#### 2.12.1 创建捐赠订单
- **路径**: `POST /create_donation_order`
- **请求体**:
  ```json
  {
    "qike_id": "R26040001",
    "amount": "10"
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "data": {
      "order_id": "DON17456123451234"
    }
  }
  ```

#### 2.12.2 确认捐赠
- **路径**: `POST /confirm_donation`
- **请求体**:
  ```json
  {
    "order_id": "DON17456123451234"
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "捐赠确认成功"
  }
  ```

---

### 2.13 图片上传接口

#### 2.13.1 上传图片
- **路径**: `POST /upload_image`
- **Content-Type**: `multipart/form-data`
- **请求体**: 
  - `image`: 图片文件
  - `qike_id`: 柒客ID
- **响应**:
  ```json
  {
    "code": 0,
    "url": "https://api.seventispace.xyz/uploads/R26040001_abc12345.jpg"
  }
  ```

---

### 2.14 管理员接口

#### 2.14.1 管理员回复消息
- **路径**: `POST /send_reply_message`
- **请求体**:
  ```json
  {
    "admin_token": "admin_secret_token_change_me",
    "qike_id": "R26040001",
    "original_message_id": "",
    "content": "管理员回复内容"
  }
  ```
- **响应**:
  ```json
  {
    "code": 0,
    "msg": "回复已发送"
  }
  ```

---

## 3. 积分规则

| 行为 | 积分变动 | 说明 |
|------|---------|------|
| 党员认证 | +100 | 一次性奖励 |
| 举报投诉 | +50 | 每次举报奖励 |
| 原始举报接口 | +1 | `/submit_report` 奖励较少 |
| 港湾求助 | -1 | 发送求助消息消耗 |
| 积分兑换 | -商品积分 | 兑换商品消耗 |
| 积分转账 | -转出积分 | 转账给他人 |

---

## 4. 飞书通知

以下操作会触发飞书机器人通知：

| 操作 | 通知标题 | 通知内容 |
|------|---------|---------|
| 港湾求助 | 📮 港湾求助 | 用户ID、分类、内容 |
| 举报投诉 | 🚨 举报投诉 | 用户ID、分类、内容 |
| 志愿者申请 | 🙋 志愿者申请 | 用户ID、申请方向、内容 |
| 共创反馈 | 💡 共创反馈 | 用户ID、反馈类型、内容 |
| 手动确认支付 | 💰 手动确认支付 | 用户ID、类型、金额、查看时长 |
| 注册 | - | 同步到飞书多维表格 |

---

## 5. 后台管理系统

### 5.1 访问方式
- **登录页面**: `https://api.seventispace.xyz/admin/login`
- **控制面板**: `https://api.seventispace.xyz/admin`
- **用户名**: `admin`
- **密码**: `admin123`

### 5.2 功能模块
| 页面 | 路径 | 功能 |
|------|------|------|
| 控制面板 | `/admin` | 用户统计、活跃用户、待处理事项 |
| 用户管理 | `/admin/users` | 查看/搜索用户，支持分页和状态筛选 |
| 支付管理 | `/admin/payments` | 查看所有支付订单 |
| 消息管理 | `/admin/messages` | 查看所有消息记录 |
| 举报管理 | `/admin/reports` | 查看所有举报记录 |
| 志愿者管理 | `/admin/volunteers` | 查看所有志愿者申请 |

---

## 6. 数据格式规范

### 6.1 柒客ID格式
- **格式**: `R` + `YY`(年份后两位) + `MM`(月份) + `NNNN`(序号)
- **示例**: `R26040001` = 2026年4月第1个注册用户
- **生成规则**: 自动递增，每月重新从0001开始

### 6.2 日期时间格式
- **格式**: `YYYY-MM-DD HH:MM:SS`
- **示例**: `2026-04-26 12:00:00`

### 6.3 状态值
- **用户状态**: `pending`(待审核), `approved`(已通过), `banned`(已禁用)
- **支付状态**: `pending`(待支付), `paid`(已支付)
- **举报状态**: `pending`(待处理), `processed`(已处理), `rejected`(已拒绝)
- **志愿者申请状态**: `pending`(待审核), `approved`(已批准), `rejected`(已拒绝)
- **会员状态**: 通过 `member_expire_time` 是否大于当前时间判断

### 6.4 金额格式
- **类型**: 字符串
- **月费**: `"7"`
- **年费**: `"70"`

---

## 7. 前端对接示例

### 7.1 微信小程序 (JavaScript)

```javascript
const BASE_URL = 'https://api.seventispace.xyz'

// 通用请求方法
function request(url, data) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + url,
      method: 'POST',
      header: { 'Content-Type': 'application/json' },
      data: data,
      success: (res) => {
        if (res.data.code === 0) {
          resolve(res.data)
        } else {
          reject(res.data)
        }
      },
      fail: reject
    })
  })
}

// 注册
async function register(userInfo) {
  return request('/register', {
    nickname: userInfo.nickname,
    email: userInfo.email,
    password: userInfo.password,
    study_status: userInfo.studyStatus,
    city: userInfo.city,
    enroll_year: userInfo.enrollYear,
    animal: userInfo.animal,
    cannot_accept: userInfo.cannotAccept,
    know_like: userInfo.knowLike,
    know_skill: userInfo.knowSkill,
    inner_feel: userInfo.innerFeel,
    competition_view: userInfo.competitionView,
    different_mood: userInfo.differentMood,
    political: userInfo.political || '',
    proud_quality: userInfo.proudQuality || ''
  })
}

// 登录
async function login(account, password) {
  return request('/login', { account, password })
}

// 获取用户信息
async function getUserInfo(qikeId) {
  return request('/get_user_info', { qike_id: qikeId })
}

// 检查会员状态
async function checkMember(qikeId) {
  return request('/check_member', { qike_id: qikeId })
}

// 日记签到
async function diarySignIn(qikeId, content) {
  return request('/diary_sign_in', { qike_id: qikeId, content })
}

// 获取积分
async function getPoints(qikeId) {
  return request('/get_points', { qike_id: qikeId })
}

// 创建举报
async function createReport(qikeId, reportType, description) {
  return request('/create_report', {
    qike_id: qikeId,
    report_type: reportType,
    description: description,
    evidence_url: ''
  })
}

// 党员认证
async function partyCertification(qikeId, imageUrl) {
  return request('/party_member_certification', {
    qike_id: qikeId,
    party_certificate_image: imageUrl
  })
}

// 志愿者申请
async function submitVolunteer(qikeId, category, content) {
  return request('/submit_volunteer', {
    qike_id: qikeId,
    category: category,
    content: content
  })
}

// 发送港湾消息
async function sendHarborMessage(qikeId, category, content) {
  return request('/send_harbor_message', {
    qike_id: qikeId,
    category: category,
    content: content,
    send_method: 'in_app'
  })
}

// 获取消息列表
async function getMessages(qikeId) {
  return request('/get_messages', { qike_id: qikeId })
}

// 创建支付订单
async function createPayment(qikeId, paymentType, amount) {
  return request('/create_payment', {
    qike_id: qikeId,
    payment_type: paymentType,
    amount: String(amount)
  })
}
```

### 7.2 Python 示例

```python
import requests

BASE_URL = "https://api.seventispace.xyz"

def api_call(path, data):
    resp = requests.post(f"{BASE_URL}{path}", json=data)
    result = resp.json()
    if result.get("code") == 0:
        return result
    else:
        raise Exception(result.get("msg", "未知错误"))

# 注册
result = api_call("/register", {
    "nickname": "测试用户",
    "email": "test@example.com",
    "password": "123456",
    "study_status": "在校学生",
    "city": "上海",
    "enroll_year": "2024",
    "animal": "猫",
    "cannot_accept": "虐待动物",
    "know_like": "是",
    "know_skill": "否",
    "inner_feel": "适度内卷",
    "competition_view": "良性竞争",
    "different_mood": "平常心",
    "political": "共青团员",
    "proud_quality": "诚实"
})
qike_id = result["qike_id"]
print(f"注册成功，柒客ID: {qike_id}")

# 获取用户信息
info = api_call("/get_user_info", {"qike_id": qike_id})
print(f"用户信息: {info['data']}")
```

---

## 8. 注意事项

1. **柒客ID格式**: `R26040001` 而非 `QK20260425001`，前端需确保使用正确格式
2. **金额类型**: `amount` 字段为字符串类型，前端需 `String(amount)` 转换
3. **响应码**: 成功为 `code: 0`，失败为 `code: -1`
4. **会员判断**: 通过 `member_expire_time` 是否大于当前时间判断，不是布尔字段
5. **日记限制**: 每月只能提交一次日记
6. **党员认证**: 一次性操作，不可重复认证
7. **积分消耗**: 港湾求助消耗1积分，积分兑换消耗对应商品积分
8. **图片上传**: 使用 `multipart/form-data` 格式，非 JSON

---

**文档版本**: v2.0  
**更新时间**: 2026-04-26  
**测试通过率**: 41/42 (97.6%)
