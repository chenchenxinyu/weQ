#!/usr/bin/env python3
import requests
import json
import time
import sys

BASE_URL = "http://127.0.0.1:9007"
TEST_EMAIL = f"test_bot_{int(time.time())}@test.com"
TEST_PASSWORD = "test123456"
TEST_QIKE_ID = ""

results = []

def test_api(name, method, path, data=None, expected_code=0):
    global TEST_QIKE_ID
    url = f"{BASE_URL}{path}"
    try:
        if method == "GET":
            resp = requests.get(url, params=data, timeout=10)
        else:
            resp = requests.post(url, json=data, timeout=10)
        result = resp.json()
        code = result.get("code", -999)
        passed = code == expected_code
        status = "✅ PASS" if passed else "❌ FAIL"
        msg = result.get("msg", "")
        print(f"{status} | {name} | code={code} | msg={msg}")
        if not passed:
            print(f"       Request: {json.dumps(data, ensure_ascii=False) if data else 'N/A'}")
            print(f"       Response: {json.dumps(result, ensure_ascii=False)[:200]}")
        results.append({"name": name, "passed": passed, "code": code, "msg": msg, "response": result})
        return result
    except Exception as e:
        print(f"❌ ERROR | {name} | {str(e)}")
        results.append({"name": name, "passed": False, "code": -999, "msg": str(e), "response": {}})
        return {}

print("=" * 60)
print("七钛空间小程序后端综合测试")
print("=" * 60)

# 1. 健康检查
print("\n--- 1. 健康检查 ---")
test_api("服务状态", "GET", "/")

# 2. 注册
print("\n--- 2. 注册功能 ---")
reg_data = {
    "nickname": "测试机器人",
    "email": TEST_EMAIL,
    "password": TEST_PASSWORD,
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
reg_result = test_api("注册新用户", "POST", "/register", reg_data)
if reg_result.get("code") == 0:
    TEST_QIKE_ID = reg_result.get("qike_id", "")
    print(f"       注册成功! 柒客ID: {TEST_QIKE_ID}")

# 3. 登录
print("\n--- 3. 登录功能 ---")
login_result = test_api("邮箱登录", "POST", "/login", {"account": TEST_EMAIL, "password": TEST_PASSWORD})

# 4. 获取用户信息
print("\n--- 4. 用户信息 ---")
test_api("获取用户信息(别名)", "POST", "/get_user_info", {"qike_id": TEST_QIKE_ID})
test_api("获取用户信息(原始)", "GET", "/user_info", {"qike_id": TEST_QIKE_ID})

# 5. 更新用户信息
print("\n--- 5. 更新用户信息 ---")
test_api("更新用户信息", "POST", "/update_user_info", {
    "qike_id": TEST_QIKE_ID,
    "nickname": "测试机器人_已更新",
    "flower_name": "测试花名"
})

# 6. 刷新登录
print("\n--- 6. 刷新登录 ---")
test_api("刷新登录状态", "POST", "/refresh_login", {"qike_id": TEST_QIKE_ID})

# 7. 会员相关
print("\n--- 7. 会员相关 ---")
test_api("检查会员状态(别名)", "POST", "/check_member", {"qike_id": TEST_QIKE_ID})
test_api("缴费状态查询", "GET", "/payment_status", {"qike_id": TEST_QIKE_ID})

# 8. 创建支付订单
print("\n--- 8. 支付订单 ---")
pay_result = test_api("创建支付订单(原始)", "POST", "/create_payment_order", {
    "qike_id": TEST_QIKE_ID,
    "payment_type": "monthly",
    "amount": "7"
})
order_id = pay_result.get("data", {}).get("order_id", "")

pay_alias_result = test_api("创建支付订单(别名)", "POST", "/create_payment", {
    "qike_id": TEST_QIKE_ID,
    "payment_type": "monthly",
    "amount": "7"
})

# 9. 确认支付
print("\n--- 9. 确认支付 ---")
if order_id:
    test_api("确认支付", "POST", "/confirm_payment", {"order_id": order_id})

# 10. 手动确认支付
print("\n--- 10. 手动确认支付 ---")
test_api("手动确认支付", "POST", "/confirm_payment_manual", {
    "qike_id": TEST_QIKE_ID,
    "payment_type": "monthly",
    "amount": "7",
    "remark": "月费",
    "view_duration": 5000
})

# 11. 再次检查会员状态
print("\n--- 11. 支付后会员状态 ---")
test_api("支付后会员状态", "POST", "/check_member", {"qike_id": TEST_QIKE_ID})

# 12. 日记签到
print("\n--- 12. 日记签到 ---")
test_api("日记签到(别名)", "POST", "/diary_sign_in", {
    "qike_id": TEST_QIKE_ID,
    "content": "今天是美好的一天，测试日记提交功能"
})
test_api("日记签到(原始)", "POST", "/submit_diary", {
    "qike_id": TEST_QIKE_ID,
    "content": "重复提交测试"
}, expected_code=-1)

# 13. 积分相关
print("\n--- 13. 积分系统 ---")
test_api("获取积分(别名)", "POST", "/get_points", {"qike_id": TEST_QIKE_ID})
test_api("积分变动", "POST", "/change_points", {
    "qike_id": TEST_QIKE_ID,
    "change_type": "test",
    "points": 100,
    "description": "测试积分"
})
test_api("积分转账(别名)", "POST", "/points_transfer", {
    "qike_id": TEST_QIKE_ID,
    "points": 10
})
test_api("积分记录查询", "POST", "/get_point_records", {
    "qike_id": TEST_QIKE_ID,
    "change_type": ""
})

# 14. 积分商城
print("\n--- 14. 积分商城 ---")
test_api("获取兑换商品", "GET", "/get_exchange_products")
test_api("兑换商品", "POST", "/exchange_product", {
    "qike_id": TEST_QIKE_ID,
    "product_id": 1
})
test_api("获取兑换订单", "POST", "/get_exchange_orders", {
    "qike_id": TEST_QIKE_ID,
    "change_type": ""
})

# 15. 党员认证
print("\n--- 15. 党员认证 ---")
test_api("党员认证(别名)", "POST", "/party_member_certification", {
    "qike_id": TEST_QIKE_ID,
    "party_certificate_image": "https://example.com/cert.jpg"
})
test_api("党员认证(原始)", "POST", "/party_member_certify", {
    "qike_id": TEST_QIKE_ID,
    "image_url": "https://example.com/cert2.jpg"
}, expected_code=-1)
test_api("党员状态查询", "POST", "/get_party_status", {
    "qike_id": TEST_QIKE_ID,
    "change_type": ""
})

# 16. 举报投诉
print("\n--- 16. 举报投诉 ---")
test_api("举报(别名)", "POST", "/create_report", {
    "qike_id": TEST_QIKE_ID,
    "report_type": "content",
    "description": "测试举报内容",
    "evidence_url": ""
})
test_api("举报(原始)", "POST", "/submit_report", {
    "qike_id": TEST_QIKE_ID,
    "category": "other",
    "content": "测试原始举报接口"
})

# 17. 消息系统
print("\n--- 17. 消息系统 ---")
test_api("发送港湾消息", "POST", "/send_harbor_message", {
    "qike_id": TEST_QIKE_ID,
    "category": "emotion",
    "content": "测试港湾求助消息"
})
test_api("获取消息列表", "POST", "/get_messages", {"qike_id": TEST_QIKE_ID})
test_api("获取未读数", "POST", "/get_unread_count", {"qike_id": TEST_QIKE_ID})
test_api("标记消息已读", "POST", "/mark_read", {"qike_id": TEST_QIKE_ID})

# 18. 志愿者申请
print("\n--- 18. 志愿者申请 ---")
test_api("志愿者申请(别名)", "POST", "/submit_volunteer", {
    "qike_id": TEST_QIKE_ID,
    "category": "emotion",
    "content": "测试志愿者申请"
})
test_api("志愿者申请(原始)", "POST", "/submit_volunteer_application", {
    "qike_id": TEST_QIKE_ID,
    "category": "career",
    "content": "测试原始志愿者申请接口"
})

# 19. 共创反馈
print("\n--- 19. 共创反馈 ---")
test_api("共创反馈", "POST", "/submit_co_create_feedback", {
    "qike_id": TEST_QIKE_ID,
    "category": "suggestion",
    "content": "测试共创反馈"
})

# 20. 捐赠
print("\n--- 20. 捐赠 ---")
don_result = test_api("创建捐赠订单", "POST", "/create_donation_order", {
    "qike_id": TEST_QIKE_ID,
    "amount": "10"
})
don_order_id = don_result.get("data", {}).get("order_id", "")
if don_order_id:
    test_api("确认捐赠", "POST", "/confirm_donation", {"order_id": don_order_id})

# 21. 举报(前端别名submitReport)
print("\n--- 21. 前端别名接口 ---")
test_api("举报(submitReport别名)", "POST", "/submitReport", {
    "qike_id": TEST_QIKE_ID,
    "report_type": "ad",
    "description": "测试submitReport别名"
})

# 22. 管理员回复消息
print("\n--- 22. 管理员回复 ---")
test_api("管理员回复消息", "POST", "/send_reply_message", {
    "admin_token": "admin_secret_token_change_me",
    "qike_id": TEST_QIKE_ID,
    "content": "管理员回复测试消息"
})

# 23. 最终状态检查
print("\n--- 23. 最终状态检查 ---")
test_api("最终用户信息", "POST", "/get_user_info", {"qike_id": TEST_QIKE_ID})
test_api("最终积分", "POST", "/get_points", {"qike_id": TEST_QIKE_ID})
test_api("最终会员状态", "POST", "/check_member", {"qike_id": TEST_QIKE_ID})

# 汇总
print("\n" + "=" * 60)
passed = sum(1 for r in results if r["passed"])
failed = sum(1 for r in results if not r["passed"])
total = len(results)
print(f"测试完成: {passed}/{total} 通过, {failed} 失败")
if failed > 0:
    print("\n失败的测试:")
    for r in results:
        if not r["passed"]:
            print(f"  ❌ {r['name']}: code={r['code']}, msg={r['msg']}")
print("=" * 60)

if TEST_QIKE_ID:
    print(f"\n测试用户柒客ID: {TEST_QIKE_ID}")
    print(f"可在后台管理页面查看: https://api.seventispace.xyz/admin")
