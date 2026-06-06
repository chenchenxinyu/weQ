# 小程序代码整体优化 Spec

## Why
当前小程序代码存在冗余代码、样式复用不足、部分页面逻辑复杂、请求未统一拦截等问题，影响开发效率和运行性能。需要对除 server.py 和 sqlcmd.md 外的代码进行整体优化，提升代码质量和可维护性。

## What Changes
- 清理冗余样式代码，提取公共样式
- 优化 utils 工具函数，统一请求拦截和错误处理
- 简化复杂页面的 JS 逻辑，拆分过长函数
- 优化 WXML 结构，减少嵌套层级
- 添加 loading 和空状态统一组件
- 优化图片资源引用方式

## Impact
- Affected specs: 积分系统、用户认证、页面导航
- Affected code: utils/*, pages/f4/*, pages/mall/*, pages/rules/*, app.wxss, components/tabbar/*

## ADDED Requirements

### Requirement: 统一请求拦截
系统 SHALL 对所有 API 请求统一进行 loading 显示和错误处理。

#### Scenario: 请求成功
- WHEN 用户触发 API 请求
- THEN 自动显示 loading，成功后自动隐藏，失败显示 toast 提示

#### Scenario: 请求失败
- WHEN 请求失败（网络错误/服务器错误）
- THEN 显示统一错误提示，不阻断用户操作

### Requirement: 公共样式提取
系统 SHALL 提取所有页面重复使用的样式到 app.wxss 或公共样式文件。

#### Scenario: 提取公共样式
- WHEN 多个页面使用相同的按钮/卡片/列表样式
- THEN 将样式提取到公共文件，减少重复代码

### Requirement: 空状态组件
系统 SHALL 提供统一的空状态展示组件。

#### Scenario: 无数据时展示
- WHEN 列表数据为空
- THEN 展示统一的空状态图标和文字提示

## MODIFIED Requirements

### Requirement: F4 积分页面
优化 F4 积分页面样式结构，去除冗余嵌套，提升渲染性能。

### Requirement: 积分商城页面
优化积分商城页面商品列表渲染，使用 wx:key 提升列表性能。

### Requirement: 积分细则页面
优化积分细则页面滚动性能，减少不必要的 DOM 节点。

## REMOVED Requirements
无
