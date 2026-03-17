from pydantic import BaseModel, field_validator, model_validator
from datetime import date, datetime
from typing import Optional
import re


APPLICATION_TYPES = ["旅費", "購買", "稟議"]
STATUSES = ["申請中", "承認済", "差戻し"]


class ApplicationCreate(BaseModel):
    title: str
    applicant_name: str
    department: str
    application_type: str
    application_date: date
    amount: int
    description: Optional[str] = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("件名は必須です。")
        if len(v) > 100:
            raise ValueError("件名は100文字以内で入力してください。")
        return v

    @field_validator("applicant_name")
    @classmethod
    def validate_applicant_name(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("申請者名は必須です。")
        if len(v) > 50:
            raise ValueError("申請者名は50文字以内で入力してください。")
        return v

    @field_validator("department")
    @classmethod
    def validate_department(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("部門は必須です。")
        if len(v) > 30:
            raise ValueError("部門は30文字以内で入力してください。")
        return v

    @field_validator("application_type")
    @classmethod
    def validate_application_type(cls, v: str) -> str:
        if v not in APPLICATION_TYPES:
            raise ValueError(f"申請種別は {'/'.join(APPLICATION_TYPES)} のいずれかを指定してください。")
        return v

    @field_validator("application_date")
    @classmethod
    def validate_application_date(cls, v: date) -> date:
        from datetime import date as date_type
        if v > date_type.today():
            raise ValueError("申請日は本日以前の日付を指定してください。")
        return v

    @field_validator("amount")
    @classmethod
    def validate_amount(cls, v: int) -> int:
        if v < 1:
            raise ValueError("金額は1以上の整数で入力してください。")
        if v > 9999999:
            raise ValueError("金額は9999999以下で入力してください。")
        return v

    @field_validator("description")
    @classmethod
    def validate_description(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and len(v) > 500:
            raise ValueError("内容は500文字以内で入力してください。")
        return v


class ApplicationResponse(BaseModel):
    application_id: int
    title: str
    applicant_name: str
    department: str
    application_type: str
    application_date: date
    amount: int
    description: Optional[str]
    status: str
    rejection_reason: Optional[str]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ApplicationListItem(BaseModel):
    application_id: int
    title: str
    applicant_name: str
    department: str
    application_type: str
    application_date: date
    amount: int
    status: str

    model_config = {"from_attributes": True}


class ApplicationListResponse(BaseModel):
    items: list[ApplicationListItem]
    total_count: int


class ApproveResponse(BaseModel):
    application_id: int
    status: str


class RejectRequest(BaseModel):
    rejection_reason: str

    @field_validator("rejection_reason")
    @classmethod
    def validate_rejection_reason(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("差戻し理由を入力してください。")
        if len(v) > 200:
            raise ValueError("差戻し理由は200文字以内で入力してください。")
        return v


class RejectResponse(BaseModel):
    application_id: int
    status: str
