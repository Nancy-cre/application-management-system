import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import ApplicationList from '../pages/ApplicationList'
import * as api from '../api/applications'

vi.mock('../api/applications')

const mockFetchApplications = vi.mocked(api.fetchApplications)

const mockItems = [
  {
    application_id: 1,
    title: '大阪出張旅費申請',
    applicant_name: '山田 太郎',
    department: '営業部',
    application_type: '旅費' as const,
    application_date: '2026-03-10',
    amount: 25000,
    status: '申請中' as const,
  },
  {
    application_id: 2,
    title: 'PC周辺機器購入',
    applicant_name: '鈴木 花子',
    department: '開発部',
    application_type: '購買' as const,
    application_date: '2026-03-05',
    amount: 80000,
    status: '承認済' as const,
  },
]

function renderComponent() {
  return render(
    <MemoryRouter>
      <ApplicationList />
    </MemoryRouter>
  )
}

describe('申請一覧画面', () => {
  beforeEach(() => {
    mockFetchApplications.mockResolvedValue({ items: mockItems, total_count: 2 })
  })

  it('初期表示で申請一覧が表示される', async () => {
    renderComponent()
    await waitFor(() => {
      expect(screen.getByText('大阪出張旅費申請')).toBeInTheDocument()
      expect(screen.getByText('PC周辺機器購入')).toBeInTheDocument()
    })
  })

  it('件数が正しく表示される', async () => {
    renderComponent()
    await waitFor(() => {
      expect(screen.getByText('検索結果：2件')).toBeInTheDocument()
    })
  })

  it('検索フォームの各フィールドが存在する', () => {
    renderComponent()
    expect(screen.getByPlaceholderText('部分一致')).toBeInTheDocument()
    expect(screen.getByText('検索')).toBeInTheDocument()
    expect(screen.getByText('クリア')).toBeInTheDocument()
  })

  it('From > To のバリデーションエラーが表示される', async () => {
    const user = userEvent.setup()
    renderComponent()
    await waitFor(() => screen.getByText('検索'))

    const fromInput = screen.getAllByDisplayValue('')[0]
    // 日付フィールドに直接値をセット
    const dateInputs = document.querySelectorAll('input[type="date"]')
    await user.type(dateInputs[0], '2026-03-10')
    await user.type(dateInputs[1], '2026-03-01')

    await user.click(screen.getByText('検索'))
    await waitFor(() => {
      expect(screen.getByText('申請日Fromは申請日To以前を指定してください。')).toBeInTheDocument()
    })
  })

  it('データがない場合に「該当するデータがありません。」が表示される', async () => {
    mockFetchApplications.mockResolvedValue({ items: [], total_count: 0 })
    renderComponent()
    await waitFor(() => {
      expect(screen.getByText('該当するデータがありません。')).toBeInTheDocument()
    })
  })

  it('ステータスバッジが表示される', async () => {
    renderComponent()
    await waitFor(() => {
      expect(screen.getByText('申請中')).toBeInTheDocument()
      expect(screen.getByText('承認済')).toBeInTheDocument()
    })
  })

  it('新規登録ボタンが存在する', async () => {
    renderComponent()
    await waitFor(() => {
      expect(screen.getByText('新規登録')).toBeInTheDocument()
    })
  })
})
