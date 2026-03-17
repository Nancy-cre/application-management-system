from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import date
from typing import Optional
from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/api/applications", tags=["applications"])


@router.get("", response_model=schemas.ApplicationListResponse)
def list_applications(
    applicant_name: Optional[str] = Query(None),
    application_date_from: Optional[date] = Query(None),
    application_date_to: Optional[date] = Query(None),
    application_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    if (
        application_date_from is not None
        and application_date_to is not None
        and application_date_from > application_date_to
    ):
        raise HTTPException(
            status_code=400,
            detail="申請日Fromは申請日To以前を指定してください。",
        )

    items, total_count = crud.get_applications(
        db,
        applicant_name=applicant_name,
        application_date_from=application_date_from,
        application_date_to=application_date_to,
        application_type=application_type,
    )
    return schemas.ApplicationListResponse(items=items, total_count=total_count)


@router.get("/{application_id}", response_model=schemas.ApplicationResponse)
def get_application(application_id: int, db: Session = Depends(get_db)):
    app = crud.get_application(db, application_id)
    if app is None:
        raise HTTPException(status_code=404, detail="申請データが見つかりません。")
    return app


@router.post("", response_model=schemas.ApplicationResponse, status_code=201)
def create_application(payload: schemas.ApplicationCreate, db: Session = Depends(get_db)):
    return crud.create_application(db, payload)


@router.post("/{application_id}/approve", response_model=schemas.ApproveResponse)
def approve_application(application_id: int, db: Session = Depends(get_db)):
    app = crud.approve_application(db, application_id)
    if app is None:
        raise HTTPException(status_code=404, detail="申請データが見つかりません。")
    return schemas.ApproveResponse(application_id=app.application_id, status=app.status)


@router.post("/{application_id}/reject", response_model=schemas.RejectResponse)
def reject_application(
    application_id: int,
    payload: schemas.RejectRequest,
    db: Session = Depends(get_db),
):
    app = crud.reject_application(db, application_id, payload.rejection_reason)
    if app is None:
        raise HTTPException(status_code=404, detail="申請データが見つかりません。")
    return schemas.RejectResponse(application_id=app.application_id, status=app.status)
