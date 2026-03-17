import type {
  ApplicationListResponse,
  ApplicationDetail,
  ApplicationCreateRequest,
  SearchParams,
} from '../types/application'

const BASE_URL = '/api/applications'

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const detail = body?.detail
    if (typeof detail === 'string') throw new Error(detail)
    if (Array.isArray(detail)) {
      const msgs = detail.map((e: { msg: string }) => e.msg).join(' / ')
      throw new Error(msgs)
    }
    throw new Error(`エラーが発生しました（${res.status}）`)
  }
  return res.json() as Promise<T>
}

export async function fetchApplications(params: SearchParams): Promise<ApplicationListResponse> {
  const query = new URLSearchParams()
  if (params.applicant_name) query.set('applicant_name', params.applicant_name)
  if (params.application_date_from) query.set('application_date_from', params.application_date_from)
  if (params.application_date_to) query.set('application_date_to', params.application_date_to)
  if (params.application_type) query.set('application_type', params.application_type)

  const url = query.toString() ? `${BASE_URL}?${query}` : BASE_URL
  const res = await fetch(url)
  return handleResponse<ApplicationListResponse>(res)
}

export async function fetchApplication(id: number): Promise<ApplicationDetail> {
  const res = await fetch(`${BASE_URL}/${id}`)
  return handleResponse<ApplicationDetail>(res)
}

export async function createApplication(payload: ApplicationCreateRequest): Promise<ApplicationDetail> {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse<ApplicationDetail>(res)
}

export async function approveApplication(id: number): Promise<{ application_id: number; status: string }> {
  const res = await fetch(`${BASE_URL}/${id}/approve`, { method: 'POST' })
  return handleResponse(res)
}

export async function rejectApplication(
  id: number,
  rejection_reason: string
): Promise<{ application_id: number; status: string }> {
  const res = await fetch(`${BASE_URL}/${id}/reject`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rejection_reason }),
  })
  return handleResponse(res)
}
