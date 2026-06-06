#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
日记导入功能最终验证脚本
"""

import json
import sys
import os

sys.path.insert(0, '/home/firebot/weapp')

from main import (
    _detect_import_format,
    _parse_dayone_json,
    _parse_flomo_format,
    _parse_csv_format,
    _parse_markdown_format,
    _parse_generic_json,
    _parse_plaintext
)

def test_all_formats():
    """测试所有格式"""
    
    print("\n" + "🚀"*20)
    print("🎯 日记导入功能最终验证")
    print("🚀"*20)
    
    # 1. Day One JSON
    print("\n" + "="*60)
    print("📝 1. Day One JSON 格式")
    print("="*60)
    
    dayone_data = {
        "entries": [
            {
                "text": "今天天气真好，去公园散步了。心情很愉快！",
                "createdAt": "2024-03-15T10:30:00Z",
                "tags": ["生活", "心情"],
                "mood": "开心"
            }
        ]
    }
    
    raw = json.dumps(dayone_data, ensure_ascii=False)
    detected = _detect_import_format(raw)
    entries = _parse_dayone_json(raw)
    
    assert detected == "dayone", f"格式检测错误: {detected}"
    assert len(entries) == 1, f"解析数量错误: {len(entries)}"
    assert entries[0]['content'] == "今天天气真好，去公园散步了。心情很愉快！", f"内容错误"
    assert entries[0]['tags'] == "生活,心情", f"标签错误: {entries[0]['tags']}"
    print(f"✅ 检测: {detected}, 解析: {len(entries)} 条, 内容正确, 标签正确")
    
    # 2. Flomo 格式
    print("\n" + "="*60)
    print("📝 2. Flomo/闪念胶囊 格式")
    print("="*60)
    
    flomo_data = """#工作 #日记导入 , 2024/3/15 14:30
今天成功实现了日记导入功能的第一条测试！

#生活 #心情愉快 , 2024-3-16
这个功能太棒了，用户可以一键从其他日记App迁移数据过来。
"""
    
    detected = _detect_import_format(flomo_data)
    entries = _parse_flomo_format(flomo_data)
    
    assert detected == "flomo", f"格式检测错误: {detected}"
    assert len(entries) == 2, f"解析数量错误: {len(entries)}"
    assert "工作" in entries[0]['tags'], f"标签提取失败: {entries[0]['tags']}"
    assert "今天成功实现了" in entries[0]['content'], f"内容错误: {entries[0]['content'][:50]}"
    print(f"✅ 检测: {detected}, 解析: {len(entries)} 条, 内容完整, 标签正确")
    
    # 3. CSV 格式
    print("\n" + "="*60)
    print("📝 3. CSV 表格格式")
    print("="*60)
    
    csv_data = """日期,内容,标签
2024-03-15,今天天气很好，出去散步了,生活
2024-03-16,学习了Python编程,学习
"""
    
    detected = _detect_import_format(csv_data)
    entries = _parse_csv_format(csv_data)
    
    assert detected == "csv", f"格式检测错误: {detected}"
    assert len(entries) == 2, f"解析数量错误: {len(entries)}"
    print(f"✅ 检测: {detected}, 解析: {len(entries)} 条")
    
    # 4. Markdown 格式
    print("\n" + "="*60)
    print("📝 4. Markdown 日记格式")
    print("="*60)
    
    md_data = """## 2024/3/15 | 10:30

今天是个好天气，决定去公园散步。

### 感受
- 天气晴朗
- 空气清新

---

## 2024-03-16 14:20

学习了新的编程知识。

#学习 #成长
"""
    
    detected = _detect_import_format(md_data)
    entries = _parse_markdown_format(md_data)
    
    assert detected == "markdown", f"格式检测错误: {detected}"
    assert len(entries) == 2, f"解析数量错误: {len(entries)}，实际只有{len(entries)}条"
    print(f"✅ 检测: {detected}, 解析: {len(entries)} 条 (支持多日期行)")
    
    # 5. 通用JSON
    print("\n" + "="*60)
    print("📝 5. 通用 JSON 格式")
    print("="*60)
    
    generic_json = [
        {
            "content": "第一条通用日记",
            "date": "2024-03-15",
            "tags": ["日常"]
        },
        {
            "text": "第二条通用日记",
            "created_at": "2024-03-16T10:00:00"
        }
    ]
    
    raw = json.dumps(generic_json, ensure_ascii=False)
    detected = _detect_import_format(raw)
    entries = _parse_generic_json(raw)
    
    assert detected == "generic_json", f"格式检测错误: {detected} (应该是generic_json)"
    assert len(entries) == 2, f"解析数量错误: {len(entries)}"
    print(f"✅ 检测: {detected}, 解析: {len(entries)} 条 (不会误检为DayOne)")
    
    # 6. 纯文本
    print("\n" + "="*60)
    print("📝 6. 纯文本格式")
    print("="*60)
    
    plaintext = """2024-03-15 今天天气真好

今天早上起来发现阳光明媚，决定出去走走。

----

2024/3/16 学习笔记

今天学习了FastAPI框架的基础知识。
"""
    
    detected = _detect_import_format(plaintext)
    entries = _parse_plaintext(plaintext)
    
    assert len(entries) >= 1, f"应该至少解析出1个条目"
    print(f"✅ 检测: {detected}, 解析: {len(entries)} 条")
    
    print("\n" + "🎉"*20)
    print("✅ 所有格式测试通过！日记导入功能完全正常")
    print("🎉"*20)
    
    return True

if __name__ == "__main__":
    try:
        success = test_all_formats()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"\n❌ 测试失败: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
