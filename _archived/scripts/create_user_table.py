import pymysql

conn = pymysql.connect(
    host="127.0.0.1",
    user="weappuser",
    password="1234qwer",
    database="weapp",
    charset="utf8mb4"
)
cursor = conn.cursor()

sql = """
CREATE TABLE IF NOT EXISTS user (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nickname VARCHAR(100) COMMENT '昵称',
    email VARCHAR(100) COMMENT '邮箱',
    study_status VARCHAR(100) COMMENT '学习状态',
    city VARCHAR(50) COMMENT '常出没城市',
    enroll_year VARCHAR(20) COMMENT '大学入学年份',
    animal VARCHAR(50) COMMENT '动物缩影',
    cannot_accept VARCHAR(255) COMMENT '受伤动物最不能接受行为',
    know_like VARCHAR(20) COMMENT '是否了解喜爱',
    know_skill VARCHAR(20) COMMENT '是否了解擅长',
   内卷体会 TEXT COMMENT '跟风内卷体会',
    competition_view TEXT COMMENT '竞争共赢看法',
    different_mood TEXT COMMENT '遇到不同心态',
    political VARCHAR(50) COMMENT '政治面貌',
    proud_quality VARCHAR(255) COMMENT '最骄傲品质',
    flower_name VARCHAR(50) COMMENT '花名',
    avatar TEXT COMMENT '头像URL',
    phone VARCHAR(20) COMMENT '电话',
    password VARCHAR(100) COMMENT '密码',
    qike_id VARCHAR(50) UNIQUE COMMENT '柒客ID',
    status VARCHAR(20) DEFAULT 'pending' COMMENT '审核状态',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
"""

cursor.execute(sql)
conn.close()
print("✅ 用户表创建完成！")
