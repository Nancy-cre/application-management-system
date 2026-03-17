# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 概要

申請管理システム — 旅費・購買・稟議の申請登録・承認・差戻しを行う小規模業務Webアプリ。
保守開発デモ用として実装されており、機能追加時に複数ファイルへ自然に変更が波及する構成になっている。

## 技術構成

| 層 | 技術 |
|---|---|
| フロントエンド | React 18 + TypeScript + Vite |
| バックエンド | FastAPI (Python 3.11+) + SQLAlchemy |
| DB | SQLite |
| テスト (BE) | pytest + httpx |
| テスト (FE) | Vitest + React Testing Library |

## よく使うコマンド

### バックエンド起動

```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

### フロントエンド起動

```bash
cd frontend
npm run dev
```

### テスト実行

```bash
# バックエンド（全テスト）
cd backend && source venv/bin/activate && pytest tests/ -v

# バックエンド（特定テスト）
cd backend && source venv/bin/activate && pytest tests/test_applications.py::TestCreateApplication -v

# フロントエンド
cd frontend && npm test
```

### 初回セットアップ

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python seed.py   # 100件のサンプルデータ投入
```

```bash
cd frontend && npm install
```

## アーキテクチャ

### バックエンド構成

- `app/models.py` — SQLAlchemy モデル（`applications` テーブル）
- `app/schemas.py` — Pydantic スキーマ。**バリデーションロジックもここに集約**（field_validator）
- `app/crud.py` — DB操作。検索条件の絞り込みはここに実装
- `app/routers/applications.py` — APIルーティング。HTTPレベルのエラー処理（404等）はここ
- `app/database.py` — DB接続・セッション管理。`DATABASE_URL` 環境変数で切り替え可能

### フロントエンド構成

- `src/types/application.ts` — 型定義。APIレスポンスの型変更はまずここ
- `src/api/applications.ts` — fetch ラッパー。APIクライアント関数はここに集約
- `src/pages/` — 画面コンポーネント（一覧・詳細・登録）
- `src/components/` — 共通コンポーネント（StatusBadge, ErrorMessage）

### データフロー

画面 → `api/applications.ts` → FastAPI router → crud → SQLite

## 機能追加時の影響ファイル

| 変更内容 | 影響ファイル |
|---|---|
| 検索条件の追加 | `crud.py` / `routers/applications.py` / `schemas.py` / `ApplicationList.tsx` / `api/applications.ts` / `types/application.ts` |
| 表示項目の追加 | `models.py` / `schemas.py` / `ApplicationList.tsx` / `ApplicationDetail.tsx` / `types/application.ts` |
| 入力チェックの変更 | `schemas.py` (BE) / `ApplicationNew.tsx` or `ApplicationDetail.tsx` (FE) / `test_applications.py` / `ApplicationNew.test.tsx` |
| ステータス種別の追加 | `models.py` / `schemas.py` / `types/application.ts` / `StatusBadge.tsx` (`index.css`) |

## 注意事項

- DBファイル (`backend/applications.db`) は `.gitignore` 対象。初回は `seed.py` で生成する
- テスト用DBは `backend/test.db`（テスト後に自動削除される）
- バリデーションはクライアントとサーバー双方で実施（設計書仕様）
- 認証・認可は未実装（デモ用のため）
- 一覧の最大表示件数は20件固定（ページングなし）
