"""初期サンプルデータ投入スクリプト（100件）"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.database import SessionLocal, engine
from app import models
from datetime import date, timedelta
import random

models.Base.metadata.create_all(bind=engine)

APPLICANT_NAMES = [
    "山田 太郎", "鈴木 花子", "田中 一郎", "佐藤 美香", "伊藤 健二",
    "渡辺 恵子", "中村 浩", "小林 さくら", "加藤 雅人", "吉田 亮",
    "山本 直子", "松本 誠", "井上 由美", "木村 俊介", "清水 奈緒",
]

DEPARTMENTS = [
    "営業部", "総務部", "経理部", "開発部", "人事部",
    "マーケティング部", "購買部", "品質管理部",
]

APPLICATION_TYPES = ["旅費", "購買", "稟議"]

TITLES = {
    "旅費": [
        "大阪出張旅費申請", "東京出張交通費", "名古屋営業訪問費",
        "福岡研修旅費", "札幌視察費用", "海外出張旅費（上海）",
        "仙台顧客訪問旅費", "広島展示会参加費",
    ],
    "購買": [
        "PC周辺機器購入申請", "事務用品購入", "プリンター用紙購入",
        "会議室備品購入", "ソフトウェアライセンス購入", "清掃用具補充",
        "コピー機用インク購入", "デスク・椅子購入申請",
    ],
    "稟議": [
        "新規取引先契約締結", "システム開発委託契約", "広告掲載契約",
        "オフィス賃貸契約更新", "外部研修サービス導入", "クラウドサービス契約",
        "人材紹介サービス利用", "保険契約見直し稟議",
    ],
}

STATUSES = ["申請中", "承認済", "差戻し"]
STATUS_WEIGHTS = [0.4, 0.45, 0.15]

REJECTION_REASONS = [
    "金額の根拠が不明確です。再度確認の上、申請してください。",
    "添付すべき見積書が不足しています。",
    "予算超過のため、減額して再申請してください。",
    "申請種別が誤っています。正しい種別で再申請してください。",
]

DESCRIPTIONS = {
    "旅費": "訪問先：{dest}にて打ち合わせのため、交通費・宿泊費を申請します。",
    "購買": "{item}の在庫が不足しているため、補充購入を申請します。",
    "稟議": "標記の件について、上記条件にて契約締結の承認をお願いします。",
}


def generate_seed_data(count: int = 100):
    db = SessionLocal()
    try:
        existing = db.query(models.Application).count()
        if existing > 0:
            print(f"既にデータが存在します（{existing}件）。スキップします。")
            return

        today = date.today()
        records = []
        for i in range(count):
            app_type = random.choice(APPLICATION_TYPES)
            title = random.choice(TITLES[app_type])
            applicant = random.choice(APPLICANT_NAMES)
            dept = random.choice(DEPARTMENTS)
            days_ago = random.randint(1, 365)
            app_date = today - timedelta(days=days_ago)

            if app_type == "旅費":
                amount = random.randint(5000, 150000)
            elif app_type == "購買":
                amount = random.randint(1000, 500000)
            else:
                amount = random.randint(100000, 5000000)

            status = random.choices(STATUSES, weights=STATUS_WEIGHTS)[0]
            rejection_reason = None
            if status == "差戻し":
                rejection_reason = random.choice(REJECTION_REASONS)

            desc_template = DESCRIPTIONS[app_type]
            if app_type == "旅費":
                desc = desc_template.format(dest=random.choice(["大阪", "東京", "名古屋", "福岡", "札幌"]))
            elif app_type == "購買":
                desc = desc_template.format(item=random.choice(["コピー用紙", "トナー", "ボールペン", "ノート"]))
            else:
                desc = desc_template

            record = models.Application(
                title=title,
                applicant_name=applicant,
                department=dept,
                application_type=app_type,
                application_date=app_date,
                amount=amount,
                description=desc,
                status=status,
                rejection_reason=rejection_reason,
            )
            records.append(record)

        db.add_all(records)
        db.commit()
        print(f"{count}件のサンプルデータを投入しました。")
    finally:
        db.close()


if __name__ == "__main__":
    generate_seed_data()
