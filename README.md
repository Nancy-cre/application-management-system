# 申請管理システム

業務システムの保守開発デモに使用するサンプルアプリケーションです。
旅費・購買・稟議などの申請データを登録・参照・承認/差戻しする小規模業務Webアプリです。

## 技術構成

| 層 | 技術 |
|---|---|
| フロントエンド | React 18 + TypeScript + Vite |
| バックエンド | FastAPI (Python 3.11+) |
| DB | SQLite (SQLAlchemy ORM) |
| テスト (BE) | pytest + httpx |
| テスト (FE) | Vitest + React Testing Library |

> バックエンドは設計書の仕様に従い FastAPI を採用しました。

## ディレクトリ構成

```
.
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPIアプリ、CORS設定
│   │   ├── database.py      # SQLAlchemy設定、DBセッション
│   │   ├── models.py        # applicationsテーブル定義
│   │   ├── schemas.py       # リクエスト/レスポンススキーマ・バリデーション
│   │   ├── crud.py          # DB操作ロジック
│   │   └── routers/
│   │       └── applications.py  # APIルーティング
│   ├── seed.py              # サンプルデータ投入（100件）
│   ├── requirements.txt
│   └── tests/
│       ├── conftest.py
│       └── test_applications.py
├── frontend/
│   ├── src/
│   │   ├── api/applications.ts    # APIクライアント
│   │   ├── types/application.ts  # 型定義
│   │   ├── components/            # 共通コンポーネント
│   │   ├── pages/                 # 画面コンポーネント
│   │   └── App.tsx
│   └── package.json
└── README.md
```

## セットアップ・起動方法

### バックエンド

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

# DB初期化 & サンプルデータ投入
python seed.py

# 開発サーバー起動
uvicorn app.main:app --reload --port 8000
```

API: http://localhost:8000
Swagger UI: http://localhost:8000/docs

### フロントエンド

```bash
cd frontend
npm install
npm run dev
```

画面: http://localhost:5173

## テスト実行

### バックエンドテスト

```bash
cd backend
pytest tests/ -v
```

### フロントエンドテスト

```bash
cd frontend
npm test
```

## 画面一覧

| 画面ID | 画面名 | URL |
|---|---|---|
| SCR-APL-001 | 申請一覧 | /applications |
| SCR-APL-002 | 申請詳細 | /applications/:id |
| SCR-APL-003 | 申請登録 | /applications/new |

## API一覧

| API ID | Method | Path | 概要 |
|---|---|---|---|
| API-001 | GET | /api/applications | 申請一覧取得（最大20件） |
| API-002 | GET | /api/applications/{id} | 申請詳細取得 |
| API-003 | POST | /api/applications | 申請登録 |
| API-004 | POST | /api/applications/{id}/approve | 承認 |
| API-005 | POST | /api/applications/{id}/reject | 差戻し |

## 保守開発デモで影響が波及する主要ファイル

以下のファイルが機能追加・仕様変更の際に連動して変更が必要になります。

| 変更内容 | 影響ファイル |
|---|---|
| 検索条件の追加 | `crud.py` / `routers/applications.py` / `schemas.py` / `ApplicationList.tsx` / `api/applications.ts` / `types/application.ts` |
| 表示項目の追加 | `models.py` / `schemas.py` / `crud.py` / `ApplicationList.tsx` / `ApplicationDetail.tsx` / `types/application.ts` |
| 入力チェックの変更 | `schemas.py` (BE) / `ApplicationNew.tsx` or `ApplicationDetail.tsx` (FE) / `test_applications.py` / `ApplicationNew.test.tsx` |
| APIレスポンスの変更 | `schemas.py` / `routers/applications.py` / `api/applications.ts` / `types/application.ts` |
| ステータス種別の追加 | `models.py` / `schemas.py` / `types/application.ts` / `StatusBadge.tsx` |
