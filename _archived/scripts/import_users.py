import openpyxl
import pymysql
import hashlib
from datetime import datetime

DB_CONFIG = {
    "host": "127.0.0.1",
    "user": "weappuser",
    "password": "1234qwer",
    "database": "weapp",
    "charset": "utf8mb4"
}

DEFAULT_PASSWORD = "1234567"

ANIMAL_MAP = {
    "一丝不苟的喜鹊": "magpie",
    "步步攀登的岩羊": "goat",
    "一身正气的丹顶鹤": "crane",
    "结伴渡海的企鹅": "penguin",
    "热烈鲜活的太阳鸟": "sunbird",
    "不逐喧嚣的萤火虫": "firefly",
    "自由翱翔的雄鹰": "eagle",
    "温柔坚定的白鹿": "deer",
    "灵动好奇的狐狸": "fox",
    "坚韧不拔的骆驼": "camel",
    "深海潜行的鲸鱼": "whale",
    "破茧成蝶的蝴蝶": "butterfly",
}

POLITICAL_MAP = {
    "中共党员": "党员",
    "共青团员": "团员",
    "群众": "群众",
    "其他": "其他",
}

def get_animal_short(animal_text):
    if not animal_text:
        return ""
    for key, val in ANIMAL_MAP.items():
        if key in str(animal_text):
            return val
    return str(animal_text)[:20]

def get_political_short(political_text):
    if not political_text:
        return ""
    for key, val in POLITICAL_MAP.items():
        if key in str(political_text):
            return val
    return str(political_text)[:20]

def get_know_like(text):
    if not text:
        return ""
    text = str(text)
    if "非常清楚" in text:
        return "yes"
    elif "模糊清楚" in text:
        return "somewhat"
    elif "暂不清晰" in text:
        return "no"
    return text[:20]

def get_know_skill(text):
    if not text:
        return ""
    text = str(text)
    if "非常清晰" in text:
        return "yes"
    elif "模糊清楚" in text:
        return "somewhat"
    elif "暂不清晰" in text:
        return "no"
    return text[:20]

def import_users():
    wb = openpyxl.load_workbook("/home/firebot/weapp/社群申请记录表_数据表.xlsx")
    ws = wb.active

    conn = pymysql.connect(**DB_CONFIG)
    cursor = conn.cursor()

    cursor.execute("SELECT qike_id FROM user")
    existing_ids = set(row[0] for row in cursor.fetchall())

    imported = 0
    skipped = 0
    errors = []

    for row_idx in range(2, ws.max_row + 1):
        nickname = ws.cell(row=row_idx, column=1).value
        qike_id = ws.cell(row=row_idx, column=2).value
        political = ws.cell(row=row_idx, column=3).value
        study_status = ws.cell(row=row_idx, column=4).value
        animal = ws.cell(row=row_idx, column=5).value
        cannot_accept = ws.cell(row=row_idx, column=6).value
        know_like = ws.cell(row=row_idx, column=7).value
        know_skill = ws.cell(row=row_idx, column=8).value
        competition_view = ws.cell(row=row_idx, column=9).value
        different_mood = ws.cell(row=row_idx, column=10).value
        city = ws.cell(row=row_idx, column=11).value
        enroll_year = ws.cell(row=row_idx, column=12).value
        email = ws.cell(row=row_idx, column=13).value
        proud_quality = ws.cell(row=row_idx, column=14).value
        inner_feel = ws.cell(row=row_idx, column=15).value

        if not nickname and not qike_id:
            continue

        qike_id = str(qike_id).strip() if qike_id else ""
        nickname = str(nickname).strip() if nickname else ""

        if not qike_id or len(qike_id) < 8:
            print(f"  跳过行 {row_idx}: {nickname} - 柒客ID不完整 ({qike_id})")
            skipped += 1
            continue

        if qike_id in existing_ids:
            print(f"  跳过行 {row_idx}: {nickname} - 柒客ID已存在 ({qike_id})")
            skipped += 1
            continue

        email = str(email).strip() if email else ""
        enroll_year = str(enroll_year).strip() if enroll_year else ""
        city = str(city).strip() if city else ""
        study_status = str(study_status).strip() if study_status else ""
        animal_val = get_animal_short(animal)
        cannot_accept = str(cannot_accept).strip() if cannot_accept else ""
        know_like_val = get_know_like(know_like)
        know_skill_val = get_know_skill(know_skill)
        competition_view = str(competition_view).strip() if competition_view else ""
        different_mood = str(different_mood).strip() if different_mood else ""
        political_val = get_political_short(political)
        proud_quality = str(proud_quality).strip() if proud_quality else ""
        inner_feel = str(inner_feel).strip() if inner_feel else ""

        password_hash = hashlib.md5(DEFAULT_PASSWORD.encode()).hexdigest()

        try:
            cursor.execute("""
                INSERT INTO user (
                    nickname, email, study_status, city, enroll_year,
                    animal, cannot_accept, know_like, know_skill,
                    inner_feel, competition_view, different_mood,
                    political, proud_quality, password,
                    qike_id, status, create_time, points
                ) VALUES (
                    %s, %s, %s, %s, %s,
                    %s, %s, %s, %s,
                    %s, %s, %s,
                    %s, %s, %s,
                    %s, 'approved', NOW(), 0
                )
            """, (
                nickname, email, study_status, city, enroll_year,
                animal_val, cannot_accept, know_like_val, know_skill_val,
                inner_feel, competition_view, different_mood,
                political_val, proud_quality, password_hash,
                qike_id
            ))
            conn.commit()
            existing_ids.add(qike_id)
            imported += 1
            print(f"  导入行 {row_idx}: {nickname} ({qike_id})")
        except Exception as e:
            conn.rollback()
            errors.append(f"行 {row_idx}: {nickname} - {str(e)}")
            print(f"  错误行 {row_idx}: {nickname} - {str(e)}")

    conn.close()

    print(f"\n导入完成!")
    print(f"  成功导入: {imported}")
    print(f"  跳过: {skipped}")
    print(f"  错误: {len(errors)}")
    if errors:
        print("  错误详情:")
        for e in errors:
            print(f"    {e}")

if __name__ == "__main__":
    import_users()
