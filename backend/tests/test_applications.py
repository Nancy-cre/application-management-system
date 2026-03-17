"""申請管理APIのテスト"""
import pytest
from datetime import date, timedelta
from app import models


def create_sample_application(db, **kwargs):
    """テスト用申請データを作成するヘルパー"""
    defaults = {
        "title": "テスト申請",
        "applicant_name": "テスト 太郎",
        "department": "開発部",
        "application_type": "旅費",
        "application_date": date.today() - timedelta(days=1),
        "amount": 10000,
        "description": "テスト用の説明",
        "status": "申請中",
    }
    defaults.update(kwargs)
    app = models.Application(**defaults)
    db.add(app)
    db.commit()
    db.refresh(app)
    return app


class TestListApplications:
    def test_初期状態では空の一覧を返す(self, client):
        response = client.get("/api/applications")
        assert response.status_code == 200
        data = response.json()
        assert data["items"] == []
        assert data["total_count"] == 0

    def test_登録済みデータを一覧取得できる(self, client, db):
        create_sample_application(db, title="旅費申請A")
        create_sample_application(db, title="旅費申請B")
        response = client.get("/api/applications")
        assert response.status_code == 200
        data = response.json()
        assert data["total_count"] == 2
        assert len(data["items"]) == 2

    def test_申請者名で部分一致検索できる(self, client, db):
        create_sample_application(db, applicant_name="山田 太郎")
        create_sample_application(db, applicant_name="鈴木 花子")
        response = client.get("/api/applications?applicant_name=山田")
        assert response.status_code == 200
        data = response.json()
        assert data["total_count"] == 1
        assert data["items"][0]["applicant_name"] == "山田 太郎"

    def test_申請種別で検索できる(self, client, db):
        create_sample_application(db, application_type="旅費")
        create_sample_application(db, application_type="購買")
        create_sample_application(db, application_type="購買")
        response = client.get("/api/applications?application_type=購買")
        assert response.status_code == 200
        data = response.json()
        assert data["total_count"] == 2

    def test_申請日の範囲で検索できる(self, client, db):
        today = date.today()
        create_sample_application(db, application_date=today - timedelta(days=10))
        create_sample_application(db, application_date=today - timedelta(days=5))
        create_sample_application(db, application_date=today - timedelta(days=1))

        from_date = (today - timedelta(days=7)).isoformat()
        to_date = (today - timedelta(days=3)).isoformat()
        response = client.get(
            f"/api/applications?application_date_from={from_date}&application_date_to={to_date}"
        )
        assert response.status_code == 200
        data = response.json()
        assert data["total_count"] == 1

    def test_FromがToより大きい場合は400エラー(self, client):
        today = date.today()
        response = client.get(
            f"/api/applications?application_date_from={today.isoformat()}&application_date_to={(today - timedelta(days=1)).isoformat()}"
        )
        assert response.status_code == 400

    def test_最大20件に制限される(self, client, db):
        for i in range(25):
            create_sample_application(db, title=f"申請{i}")
        response = client.get("/api/applications")
        assert response.status_code == 200
        data = response.json()
        assert data["total_count"] == 25
        assert len(data["items"]) == 20

    def test_申請日降順で返される(self, client, db):
        today = date.today()
        create_sample_application(db, application_date=today - timedelta(days=5), title="古い申請")
        create_sample_application(db, application_date=today - timedelta(days=1), title="新しい申請")
        response = client.get("/api/applications")
        data = response.json()
        items = data["items"]
        assert items[0]["title"] == "新しい申請"
        assert items[1]["title"] == "古い申請"


class TestGetApplication:
    def test_存在するIDで詳細を取得できる(self, client, db):
        app = create_sample_application(db, title="詳細テスト申請")
        response = client.get(f"/api/applications/{app.application_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["title"] == "詳細テスト申請"
        assert data["status"] == "申請中"

    def test_存在しないIDで404を返す(self, client):
        response = client.get("/api/applications/9999")
        assert response.status_code == 404


class TestCreateApplication:
    def test_正常なデータで申請を登録できる(self, client):
        today = date.today() - timedelta(days=1)
        payload = {
            "title": "新規旅費申請",
            "applicant_name": "申請 太郎",
            "department": "営業部",
            "application_type": "旅費",
            "application_date": today.isoformat(),
            "amount": 25000,
            "description": "大阪出張のため",
        }
        response = client.post("/api/applications", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["title"] == "新規旅費申請"
        assert data["status"] == "申請中"
        assert data["application_id"] is not None

    def test_件名が未入力の場合は422エラー(self, client):
        today = date.today() - timedelta(days=1)
        payload = {
            "title": "",
            "applicant_name": "申請 太郎",
            "department": "営業部",
            "application_type": "旅費",
            "application_date": today.isoformat(),
            "amount": 25000,
        }
        response = client.post("/api/applications", json=payload)
        assert response.status_code == 422

    def test_金額が0以下の場合は422エラー(self, client):
        today = date.today() - timedelta(days=1)
        payload = {
            "title": "テスト",
            "applicant_name": "申請 太郎",
            "department": "営業部",
            "application_type": "旅費",
            "application_date": today.isoformat(),
            "amount": 0,
        }
        response = client.post("/api/applications", json=payload)
        assert response.status_code == 422

    def test_未来日の申請日は422エラー(self, client):
        future_date = (date.today() + timedelta(days=1)).isoformat()
        payload = {
            "title": "テスト",
            "applicant_name": "申請 太郎",
            "department": "営業部",
            "application_type": "旅費",
            "application_date": future_date,
            "amount": 10000,
        }
        response = client.post("/api/applications", json=payload)
        assert response.status_code == 422

    def test_不正な申請種別は422エラー(self, client):
        today = date.today() - timedelta(days=1)
        payload = {
            "title": "テスト",
            "applicant_name": "申請 太郎",
            "department": "営業部",
            "application_type": "不正な種別",
            "application_date": today.isoformat(),
            "amount": 10000,
        }
        response = client.post("/api/applications", json=payload)
        assert response.status_code == 422


class TestApproveApplication:
    def test_申請中の申請を承認できる(self, client, db):
        app = create_sample_application(db, status="申請中")
        response = client.post(f"/api/applications/{app.application_id}/approve")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "承認済"

    def test_存在しないIDで404を返す(self, client):
        response = client.post("/api/applications/9999/approve")
        assert response.status_code == 404


class TestRejectApplication:
    def test_差戻し理由を指定して差戻しできる(self, client, db):
        app = create_sample_application(db, status="申請中")
        response = client.post(
            f"/api/applications/{app.application_id}/reject",
            json={"rejection_reason": "金額の根拠が不明です。"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "差戻し"

    def test_差戻し理由が空の場合は422エラー(self, client, db):
        app = create_sample_application(db, status="申請中")
        response = client.post(
            f"/api/applications/{app.application_id}/reject",
            json={"rejection_reason": ""},
        )
        assert response.status_code == 422

    def test_差戻し理由が200文字超の場合は422エラー(self, client, db):
        app = create_sample_application(db, status="申請中")
        response = client.post(
            f"/api/applications/{app.application_id}/reject",
            json={"rejection_reason": "あ" * 201},
        )
        assert response.status_code == 422

    def test_存在しないIDで404を返す(self, client):
        response = client.post(
            "/api/applications/9999/reject",
            json={"rejection_reason": "理由"},
        )
        assert response.status_code == 404
