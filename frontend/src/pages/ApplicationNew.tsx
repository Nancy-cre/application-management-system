import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createApplication } from '../api/applications'
import type { ApplicationType } from '../types/application'
import { APPLICATION_TYPES } from '../types/application'
import ErrorMessage from '../components/ErrorMessage'

interface FormState {
  title: string
  applicant_name: string
  department: string
  application_type: ApplicationType
  application_date: string
  amount: string
  description: string
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function ApplicationNew() {
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>({
    title: '',
    applicant_name: '',
    department: '',
    application_type: '旅費',
    application_date: today(),
    amount: '',
    description: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormState, string>> = {}
    if (!form.title.trim()) newErrors.title = '件名は必須です。'
    else if (form.title.trim().length > 100) newErrors.title = '件名は100文字以内で入力してください。'

    if (!form.applicant_name.trim()) newErrors.applicant_name = '申請者名は必須です。'
    else if (form.applicant_name.trim().length > 50) newErrors.applicant_name = '申請者名は50文字以内で入力してください。'

    if (!form.department.trim()) newErrors.department = '部門は必須です。'
    else if (form.department.trim().length > 30) newErrors.department = '部門は30文字以内で入力してください。'

    if (!form.application_date) {
      newErrors.application_date = '申請日は必須です。'
    } else if (form.application_date > today()) {
      newErrors.application_date = '申請日は本日以前の日付を指定してください。'
    }

    const amountNum = Number(form.amount)
    if (!form.amount) newErrors.amount = '金額は1以上の整数で入力してください。'
    else if (!Number.isInteger(amountNum) || amountNum < 1 || amountNum > 9999999) {
      newErrors.amount = '金額は1以上9999999以下の整数で入力してください。'
    }

    if (form.description.length > 500) {
      newErrors.description = '内容は500文字以内で入力してください。'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setSubmitting(true)
    setApiError(null)
    try {
      await createApplication({
        title: form.title.trim(),
        applicant_name: form.applicant_name.trim(),
        department: form.department.trim(),
        application_type: form.application_type,
        application_date: form.application_date,
        amount: Number(form.amount),
        description: form.description || undefined,
      })
      navigate('/applications')
    } catch (e) {
      setApiError(e instanceof Error ? e.message : '登録中にエラーが発生しました。')
    } finally {
      setSubmitting(false)
    }
  }

  const Field = ({ name, label, required, children }: {
    name: keyof FormState
    label: string
    required?: boolean
    children: React.ReactNode
  }) => (
    <div className="form-group">
      <label>
        {label}
        {required && <span className="required-mark">*</span>}
      </label>
      {children}
      {errors[name] && <span style={{ color: '#c00', fontSize: '12px' }}>{errors[name]}</span>}
    </div>
  )

  return (
    <div>
      <h1 className="page-title">申請登録</h1>
      <div className="card">
        <ErrorMessage message={apiError} />
        <div className="form-layout">
          <Field name="title" label="件名" required>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={100}
              style={{ width: '100%' }}
            />
          </Field>
          <Field name="applicant_name" label="申請者名" required>
            <input
              type="text"
              value={form.applicant_name}
              onChange={(e) => setForm({ ...form, applicant_name: e.target.value })}
              maxLength={50}
              style={{ width: '240px' }}
            />
          </Field>
          <Field name="department" label="部門" required>
            <input
              type="text"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              maxLength={30}
              style={{ width: '200px' }}
            />
          </Field>
          <Field name="application_type" label="申請種別" required>
            <select
              value={form.application_type}
              onChange={(e) => setForm({ ...form, application_type: e.target.value as ApplicationType })}
              style={{ width: '120px' }}
            >
              {APPLICATION_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field name="application_date" label="申請日" required>
            <input
              type="date"
              value={form.application_date}
              max={today()}
              onChange={(e) => setForm({ ...form, application_date: e.target.value })}
              style={{ width: '160px' }}
            />
          </Field>
          <Field name="amount" label="金額（円）" required>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              min={1}
              max={9999999}
              style={{ width: '160px' }}
            />
          </Field>
          <Field name="description" label="内容">
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              maxLength={500}
              style={{ width: '100%' }}
            />
          </Field>
        </div>
        <div className="button-row">
          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            登録
          </button>
          <button className="btn btn-outline" onClick={() => navigate('/applications')} disabled={submitting}>
            戻る
          </button>
        </div>
      </div>
    </div>
  )
}

export default ApplicationNew
