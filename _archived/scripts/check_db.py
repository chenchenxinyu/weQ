import pymysql

# 连接数据库
conn = pymysql.connect(
    host='localhost',
    user='root',
    password='123456',
    database='qitai_space',
    charset='utf8mb4'
)

cursor = conn.cursor()

# 查看所有表
cursor.execute('SHOW TABLES')
tables = cursor.fetchall()
print('数据库表:')
for table in tables:
    print(f'- {table[0]}')

# 查看每个表的结构
print('\n表结构详情:')
for table in tables:
    table_name = table[0]
    print(f'\n{table_name}:')
    cursor.execute(f'DESCRIBE {table_name}')
    columns = cursor.fetchall()
    for column in columns:
        print(f'  - {column[0]}: {column[1]} (NULL: {column[2]}, Key: {column[3]}, Default: {column[4]}, Extra: {column[5]})')

cursor.close()
conn.close()