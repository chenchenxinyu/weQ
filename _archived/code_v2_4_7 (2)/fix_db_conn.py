import re

with open(r'c:\Users\seven\Desktop\code_v2_4_7\server.py', 'r', encoding='utf-8') as f:
    content = f.read()

old = """    conn = pymysql.connect(
        host="127.0.0.1",
        user="weappuser",
        password="1234qwer",
        database="weapp",
        charset="utf8mb4"
    )"""

new = "    conn = get_db()"

count = content.count(old)
content = content.replace(old, new)

with open(r'c:\Users\seven\Desktop\code_v2_4_7\server.py', 'w', encoding='utf-8') as f:
    f.write(content)

print(f"Replaced {count} occurrences")
