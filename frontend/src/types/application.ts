export type ApplicationStatus = '申請中' | '承認済' | '差戻し'
export type ApplicationType = '旅費' | '購買' | '稟議'

export const APPLICATION_TYPES: ApplicationType[] = ['旅費', '購買', '稟議']

export interface ApplicationListItem {
  application_id: number
  title: string
  applicant_name: string
  department: string
  application_type: ApplicationType
  application_date: string
  amount: number
  status: ApplicationStatus
}

export interface ApplicationDetail {
  application_id: number
  title: string
  applicant_name: string
  department: string
  application_type: ApplicationType
  application_date: string
  amount: number
  description: string | null
  status: ApplicationStatus
  rejection_reason: string | null
  created_at: string
  updated_at: string
}

export interface ApplicationListResponse {
  items: ApplicationListItem[]
  total_count: number
}

export interface ApplicationCreateRequest {
  title: string
  applicant_name: string
  department: string
  application_type: ApplicationType
  application_date: string
  amount: number
  description?: string
}

export interface SearchParams {
  applicant_name?: string
  application_date_from?: string
  application_date_to?: string
  application_type?: ApplicationType | ''
}
