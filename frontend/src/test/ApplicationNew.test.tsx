import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import ApplicationNew from '../pages/ApplicationNew'
import * as api from '../api/applications'

vi.mock('../api/applications')
const mockCreateApplication = vi.mocked(api.createApplication)

function renderComponent() {
  return render(
    <MemoryRouter initialEntries={['/applications/new']}>
      <Routes>
        <Route path="/applications/new" element={<ApplicationNew />} />
        <Route path="/applications" element={<div>一覧画面</div>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('申請登録画面', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('必須フィールドが存在する', () => {
    renderComponent()
    expect(screen.getByText('件名')).toBeInTheDocument()
    expect(screen.getByText('申請者名')).toBeInTheDocument()
    expect(screen.getByText('部門')).toBeInTheDocument()
    expect(screen.getByText('申請種別')).toBeInTheDocument()
    expect(screen.getByText('申請日')).toBeInTheDocument()
    expect(screen.getByText('金額（円）')).toBeInTheDocument()
  })

  it('件名が未入力の場合バリデーションエラーが表示される', async () => {
    const user = userEvent.setup()
    renderComponent()
    await user.click(screen.getByText('登録'))
    await waitFor(() => {
      expect(screen.getByText('件名は必須です。')).toBeInTheDocument()
    })
  })

  it('金額が0の場合バリデーションエラーが表示される', async () => {
    const user = userEvent.setup()
    renderComponent()
    await user.type(screen.getByRole('spinbutton'), '0')
    await user.click(screen.getByText('登録'))
    await waitFor(() => {
      expect(screen.getByText('金額は1以上9999999以下の整数で入力してください。')).toBeInTheDocument()
    })
  })

  it('正常なデータで登録すると一覧画面へ遷移する', async () => {
    const user = userEvent.setup()
    mockCreateApplication.mockResolvedValue({
      application_id: 1,
      title: 'テスト申請',
      applicant_name: 'テスト 太郎',
      department: '開発部',
      application_type: '旅費',
      application_date: '2026-03-17',
      amount: 10000,
      description: null,
      status: '申請中',
      rejection_reason: null,
      created_at: '2026-03-17T00:00:00',
      updated_at: '2026-03-17T00:00:00',
    })

    renderComponent()

    // 毎回 DOM を再クエリして React の再レンダリング後も正しい要素を参照する
    fireEvent.change(document.querySelectorAll('input[type="text"]')[0], { target: { value: 'テスト申請' } })   // 件名
    fireEvent.change(document.querySelectorAll('input[type="text"]')[1], { target: { value: 'テスト 太郎' } })  // 申請者名
    fireEvent.change(document.querySelectorAll('input[type="text"]')[2], { target: { value: '開発部' } })       // 部門
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '10000' } })

    await user.click(screen.getByText('登録'))

    await waitFor(() => {
      expect(screen.getByText('一覧画面')).toBeInTheDocument()
    })
  })
})
