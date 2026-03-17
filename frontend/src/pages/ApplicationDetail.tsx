import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchApplication, approveApplication, rejectApplication } from '../api/applications'
import type { ApplicationDetail as ApplicationDetailType } from '../types/application'
import StatusBadge from '../components/StatusBadge'
import ErrorMessage from '../components/ErrorMessage'

function formatAmount(amount: number): string {
  return amount.toLocaleString('ja-JP') + ' 円'
}

function ApplicationDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [detail, setDetail] = useState<ApplicationDetailType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (!id) return
    fetchApplication(Number(id))
      .then((data) => {
        setDetail(data)
        setLoading(false)
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'データの取得に失敗しました。')
        setLoading(false)
      })
  }, [id])

  const handleApprove = async () => {
    if (!detail) return
    setProcessing(true)
    setActionError(null)
    try {
      await approveApplication(detail.application_id)
      navigate('/applications')
    } catch (e) {
      setActionError(e instanceof Error ? e.message : '承認処理に失敗しました。')
    } finally {
      setProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!detail) return
    if (!rejectionReason.trim()) {
      setActionError('差戻し理由を入力してください。')
      return
    }
    if (rejectionReason.length > 200) {
      setActionError('差戻し理由は200文字以内で入力してください。')
      return
    }
    setProcessing(true)
    setActionError(null)
    try {
      await rejectApplication(detail.application_id, rejectionReason)
      navigate('/applications')
    } catch (e) {
      setActionError(e instanceof Error ? e.message : '差戻し処理に失敗しました。')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) return <div className="loading">読み込み中...</div>
  if (error) return <ErrorMessage message={error} />
  if (!detail) return null

  return (
    <div>
      <h1 className="page-title">申請詳細</h1>

      <div className="card">
        <table className="detail-table">
          <tbody>
            <tr>
              <th>申請ID</th>
              <td>{detail.application_id}</td>
            </tr>
            <tr>
              <th>件名</th>
              <td>{detail.title}</td>
            </tr>
            <tr>
              <th>申請者名</th>
              <td>{detail.applicant_name}</td>
            </tr>
            <tr>
              <th>部門</th>
              <td>{detail.department}</td>
            </tr>
            <tr>
              <th>申請種別</th>
              <td>{detail.application_type}</td>
            </tr>
            <tr>
              <th>申請日</th>
              <td>{detail.application_date}</td>
            </tr>
            <tr>
              <th>金額</th>
              <td>{formatAmount(detail.amount)}</td>
            </tr>
            <tr>
              <th>内容</th>
              <td style={{ whiteSpace: 'pre-wrap' }}>{detail.description ?? '—'}</td>
            </tr>
            <tr>
              <th>ステータス</th>
              <td><StatusBadge status={detail.status} /></td>
            </tr>
            {detail.rejection_reason && (
              <tr>
                <th>差戻し理由</th>
                <td style={{ color: '#c00' }}>{detail.rejection_reason}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 操作エリア */}
      <div className="card">
        <ErrorMessage message={actionError} />
        <div className="rejection-section">
          <div className="form-group" style={{ marginBottom: '12px' }}>
            <label>
              差戻し理由
              <span style={{ fontSize: '12px', color: '#888', marginLeft: '8px' }}>
                ※差戻し時のみ必須（200文字以内）
              </span>
            </label>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={3}
              maxLength={200}
              style={{ width: '100%', maxWidth: '480px' }}
            />
          </div>
        </div>
        <div className="button-row">
          <button
            className="btn btn-success"
            onClick={handleApprove}
            disabled={processing}
          >
            承認
          </button>
          <button
            className="btn btn-danger"
            onClick={handleReject}
            disabled={processing}
          >
            差戻し
          </button>
          <button
            className="btn btn-outline"
            onClick={() => navigate('/applications')}
            disabled={processing}
          >
            戻る
          </button>
        </div>
      </div>
    </div>
  )
}

export default ApplicationDetail
