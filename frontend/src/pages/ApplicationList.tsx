import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchApplications } from '../api/applications'
import type { ApplicationListItem, SearchParams, ApplicationType } from '../types/application'
import { APPLICATION_TYPES } from '../types/application'
import StatusBadge from '../components/StatusBadge'
import ErrorMessage from '../components/ErrorMessage'

const INITIAL_PARAMS: SearchParams = {
  applicant_name: '',
  application_date_from: '',
  application_date_to: '',
  application_type: '',
}

function formatAmount(amount: number): string {
  return amount.toLocaleString('ja-JP') + ' 円'
}

function ApplicationList() {
  const navigate = useNavigate()
  const [params, setParams] = useState<SearchParams>(INITIAL_PARAMS)
  const [inputParams, setInputParams] = useState<SearchParams>(INITIAL_PARAMS)
  const [items, setItems] = useState<ApplicationListItem[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const search = useCallback(async (searchParams: SearchParams) => {
    // クライアント側バリデーション: From > To
    if (searchParams.application_date_from && searchParams.application_date_to) {
      if (searchParams.application_date_from > searchParams.application_date_to) {
        setError('申請日Fromは申請日To以前を指定してください。')
        return
      }
    }
    setLoading(true)
    setError(null)
    try {
      const result = await fetchApplications(searchParams)
      setItems(result.items)
      setTotalCount(result.total_count)
    } catch (e) {
      setError(e instanceof Error ? e.message : '検索中にエラーが発生しました。')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    search(INITIAL_PARAMS)
  }, [search])

  const handleSearch = () => {
    setParams(inputParams)
    search(inputParams)
  }

  const handleClear = () => {
    setInputParams(INITIAL_PARAMS)
    setParams(INITIAL_PARAMS)
    search(INITIAL_PARAMS)
  }

  return (
    <div>
      <h1 className="page-title">申請一覧</h1>

      {/* 検索フォーム */}
      <div className="card">
        <div className="search-form">
          <div className="form-group">
            <label>申請者名</label>
            <input
              type="text"
              value={inputParams.applicant_name}
              onChange={(e) => setInputParams({ ...inputParams, applicant_name: e.target.value })}
              placeholder="部分一致"
              style={{ width: '160px' }}
            />
          </div>
          <div className="form-group">
            <label>申請日 From</label>
            <input
              type="date"
              value={inputParams.application_date_from}
              onChange={(e) => setInputParams({ ...inputParams, application_date_from: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>申請日 To</label>
            <input
              type="date"
              value={inputParams.application_date_to}
              onChange={(e) => setInputParams({ ...inputParams, application_date_to: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>申請種別</label>
            <select
              value={inputParams.application_type}
              onChange={(e) =>
                setInputParams({ ...inputParams, application_type: e.target.value as ApplicationType | '' })
              }
              style={{ width: '100px' }}
            >
              <option value="">全て</option>
              {APPLICATION_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ flexDirection: 'row', gap: '8px', alignItems: 'flex-end' }}>
            <button className="btn btn-primary" onClick={handleSearch}>検索</button>
            <button className="btn btn-outline" onClick={handleClear}>クリア</button>
          </div>
        </div>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <div className="loading">読み込み中...</div>
      ) : (
        <div className="card" style={{ padding: '0' }}>
          <div style={{ padding: '10px 16px', borderBottom: '1px solid #ddd' }}>
            <span className="result-count">
              {totalCount > 20
                ? `検索結果：${totalCount}件中 20件を表示`
                : `検索結果：${totalCount}件`}
            </span>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>申請ID</th>
                <th>申請者名</th>
                <th>部門</th>
                <th>申請種別</th>
                <th>件名</th>
                <th>申請日</th>
                <th>金額</th>
                <th>ステータス</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: '#888', padding: '20px' }}>
                    該当するデータがありません。
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.application_id}>
                    <td>{item.application_id}</td>
                    <td>{item.applicant_name}</td>
                    <td>{item.department}</td>
                    <td>{item.application_type}</td>
                    <td className="col-title">{item.title}</td>
                    <td>{item.application_date}</td>
                    <td className="col-amount">{formatAmount(item.amount)}</td>
                    <td><StatusBadge status={item.status} /></td>
                    <td className="col-action">
                      <button
                        className="btn btn-outline"
                        style={{ padding: '4px 12px', fontSize: '12px' }}
                        onClick={() => navigate(`/applications/${item.application_id}`)}
                      >
                        詳細
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="button-row" style={{ marginTop: '16px' }}>
        <button className="btn btn-primary" onClick={() => navigate('/applications/new')}>
          新規登録
        </button>
      </div>
    </div>
  )
}

export default ApplicationList
