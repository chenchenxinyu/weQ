#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Flomo格式解析调试"""

import re
import sys
sys.path.insert(0, '/home/firebot/weapp')

from main import _parse_flomo_format

test_data = """#工作 #日记导入测试 , 2024/3/15 14:30
今天成功实现了日记导入功能的第一条测试！支持多种主流日记软件的格式。

#生活 #心情愉快 , 2024-3-16
这个功能太棒了，用户可以一键从其他日记App迁移数据过来。"""

print("原始数据:")
print(test_data)
print("\n" + "="*60)

entries = _parse_flomo_format(test_data)
print(f"\n解析结果: {len(entries)} 条")

for i, entry in enumerate(entries, 1):
    print(f"\n条目 {i}:")
    print(f"  内容: '{entry['content']}'")
    print(f"  内容长度: {len(entry['content'])}")
    print(f"  日期: {entry['date']}")
    print(f"  标签: {entry['tags']}")

# 手动测试正则表达式
print("\n" + "="*60)
print("手动测试正则表达式:")

line = "#工作 #日记导入测试 , 2024/3/15 14:30"
match = re.match(r'^(#?\s*)(.+?)\s*,\s*(\d{4})[/-](\d{1,2})[/-](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2}))?', line)

if match:
    print(f"\n原始行: {line}")
    print(f"group(0) 完整匹配: '{match.group()}'")
    print(f"group(1): '{match.group(1)}'")
    print(f"group(2) 内容部分: '{match.group(2)}'")
    print(f"group(3-7) 日期时间: {match.group(3,4,5,6,7)}")
    
    content = match.group(2).strip()
    print(f"\n提取的内容: '{content}'")
    
    tag_match = re.findall(r'#([^\s#，,]+)', content)
    print(f"提取的标签: {tag_match}")
    
    clean_content = re.sub(r'#([^\s#，,]+)', '', content).strip().lstrip(", ").strip()
    print(f"清理后的内容: '{clean_content}'")
