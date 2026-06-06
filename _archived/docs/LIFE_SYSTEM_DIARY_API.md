# 人生系统日记 - 前端接口文档

> 基础URL: `https://api.seventispace.xyz`
> 所有接口均为 POST，Content-Type: application/json

---

## 一、日记 CRUD

### 1. 提交日记

```
POST /diary_v2/submit
```

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |
| content | string | 是 | 日记正文（≥10字） |
| mood | string | 否 | 心情标签（如"平静"、"开心"、"焦虑"） |
| tags | string | 否 | 自定义标签，逗号分隔（如"散步,心情,反思"） |
| image_url | string | 否 | 图片地址 |

**响应示例**

```json
{
  "code": 0,
  "msg": "日记已保存，AI正在分析中",
  "data": {
    "diary_id": "DV17791985539852"
  }
}
```

**错误响应**
- `{"code": -1, "msg": "参数不完整"}`
- `{"code": -1, "msg": "日记内容至少需要10个字"}`

**说明**: 日记提交后自动触发AI异步分析，前端可轮询detail接口查看ai_status变化。

---

### 2. 获取日记列表

```
POST /diary_v2/list
```

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |
| page | int | 否 | 页码，默认1 |
| page_size | int | 否 | 每页条数，默认20 |

**响应结构**

```json
{
  "code": 0,
  "diaries": [
    {
      "diary_id": "DV17791985539852",
      "mood": "平静",
      "tags": "",
      "word_count": 19,
      "has_image": false,
      "image_url": "",
      "ai_status": "done",
      "created_at": "2026-05-19 21:49",
      "ai_category": "生活",
      "ai_sentiment": "positive",
      "ai_summary": "用户在公园散步后感到心情舒畅..."
    }
  ],
  "total": 15,
  "page": 1,
  "page_size": 20,
  "has_more": false
}
```

**ai_status 枚举值**
- `pending` — 待分析
- `analyzing` — 分析中
- `done` — 分析完成
- `failed` — 分析失败

---

### 3. 获取日记详情

```
POST /diary_v2/detail
```

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |
| diary_id | string | 是 | 日记ID |

**响应结构**

```json
{
  "code": 0,
  "data": {
    "diary_id": "DV17791985539852",
    "content": "今天天气很好，去公园散步了。心情舒畅。",
    "mood": "平静",
    "tags": ["散步", "心情"],
    "word_count": 19,
    "has_image": false,
    "image_url": "",
    "ai_status": "done",
    "created_at": "2026-05-19 21:49:13",
    "ai_analysis": {
      "analysis_id": "ANA1779198600123",
      "category": "生活",
      "sub_categories": ["户外活动", "情绪记录"],
      "keywords": ["公园", "散步", "心情舒畅"],
      "sentiment": "positive",
      "sentiment_score": 0.65,
      "summary": "用户在公园散步后感到心情舒畅，通过写日记缓解工作压力。",
      "insight": "用户开始有意识地关注内心感受，这是自我认知觉醒的信号...",
      "life_system_tags": ["自我认知", "情绪管理"],
      "progress_contribution": 2.0,
      "model_used": "z-ai/glm-4.7-flash-free"
    }
  }
}
```

**说明**: ai_analysis 仅在 ai_status=done 时有值，否则为空对象 `{}`。

---

### 4. 删除日记

```
POST /diary_v2/delete
```

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |
| diary_id | string | 是 | 日记ID |

**响应示例**

```json
{"code": 0, "msg": "删除成功"}
// 或
{"code": -1, "msg": "日记不存在或无权操作"}
```

**说明**: 软删除，数据保留但不再显示。

---

### 5. 重新触发AI分析

```
POST /diary_v2/reanalyze
```

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |
| diary_id | string | 是 | 日记ID |
| force_reanalyze | bool | 否 | 是否强制重新分析 |

**响应示例**

```json
{"code": 0, "msg": "已提交重新分析"}
```

**说明**: 清除旧分析结果并重新调用AI。

---

## 二、人生系统进度

### 6. 获取人生系统状态

```
POST /life_system/status
```

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |

**响应结构**

```json
{
  "code": 0,
  "data": {
    "total_diaries": 5,
    "analyzed_diaries": 4,
    "current_stage": "exploring",
    "current_stage_name": "探索期",
    "current_stage_icon": "🔍",
    "current_stage_desc": "持续记录，发现模式",
    "progress_value": 4.5,
    "max_progress": 100,
    "unlocked_dimensions": ["自我认知", "情绪管理"],
    "life_guide_draft": "",
    "last_diary_at": "2026-05-19 21:49",
    "stage_percent": 50.0,
    "next_stage_name": "成长期",
    "next_stage_threshold": 10,
    "stages": [
      {"key": "awakening", "name": "觉醒期", "icon": "🌱", "threshold": 0},
      {"key": "exploring", "name": "探索期", "icon": "🔍", "threshold": 3},
      {"key": "growing", "name": "成长期", "icon": "🌿", "threshold": 10},
      {"key": "illuminating", "name": "洞察期", "icon": "💡", "threshold": 25},
      {"key": "transcending", "name": "超越期", "icon": "🦋", "threshold": 50}
    ]
  }
}
```

**阶段说明**

| 阶段 | 图标 | 解锁阈值 | 说明 |
|------|------|----------|------|
| 觉醒期 | 🌱 | 0 | 开始记录，认识自己 |
| 探索期 | 🔍 | 3 | 持续记录，发现模式 |
| 成长期 | 🌿 | 10 | 深度反思，形成认知 |
| 洞察期 | 💡 | 25 | AI提炼，获得洞见 |
| 超越期 | 🦋 | 50 | 人生系统指南成型 |

**前端展示建议**:
- 进度条: `progress_value / max_progress * 100%`
- 当前阶段图标+名称作为主显示
- stage_percent 用于当前阶段内的子进度条
- unlocked_dimensions 作为已解锁徽章展示

---

### 7. 按分类查看日记统计

```
POST /life_system/diaries_by_category
```

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| qike_id | string | 是 | 用户柒客ID |

**响应结构**

```json
{
  "code": 0,
  "categories": [
    {"category": "生活", "count": 3, "avg_sentiment": 0.65},
    {"category": "情绪", "count": 1, "avg_sentiment": 0.30},
    {"category": "成长", "count": 1, "avg_sentiment": 0.80}
  ]
}
```

**说明**: 用于前端"AI智能分类"视图的数据源。仅返回已分析的日记统计。

---

## 三、前端对接要点

### 数据流

```
用户写日记 → submit → 加密存储 → 异步AI分析 → 更新进度
                ↓
         轮询 detail 或 list 查看 ai_status
                ↓
     ai_status=done → 显示AI摘要/洞见/标签
```

### 页面建议

**页面A：日记列表页（时间线模式）**
- 调用 `/diary_v2/list` 展示日记卡片
- 卡片显示：日期 + mood图标 + 一行preview(用ai_summary或截取content) + AI状态角标
- 点击进入详情页

**页面B：日记详情页**
- 调用 `/diary_v2/detail` 显示完整内容
- 底部AI分析区域（ai_status=done时展开）：
  - 分类标签 + 情感倾向色块
  - AI摘要（summary）
  - 深度洞见（insight）— 高亮样式
  - 关键词云（keywords）
  - 人生维度标签（life_system_tags）

**页面C：AI智能分类视图**
- 调用 `/life_system/diaries_by_category` 获取分类饼图数据
- 各分类下展示对应日记
- 配合情感分数做可视化

**页面D：人生系统主页**
- 调用 `/life_system/status` 获取核心数据
- 顶部大进度条（progress_value/max_progress）
- 当前阶段名称+图标+描述
- 已解锁维度徽章组（unlocked_dimensions）
- 五个阶段的里程碑时间线（stages数组渲染）

### 加密说明
- 日记内容在服务端AES加密存储，数据库中不可读明文
- 前端无需关心加密细节，API返回的是解密后的明文
- 隐私保护由后端保证

### AI分析时机
- 提交日记后立即异步触发，无需前端额外操作
- 建议在详情页加一个轮询（每3秒一次，最多10次）检测ai_status变化
- 也可在列表页直接展示ai_status状态

### 错误码统一
- `code: 0` — 成功
- `code: -1` — 业务失败（msg字段含具体原因）
