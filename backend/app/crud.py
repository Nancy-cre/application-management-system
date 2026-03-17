from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import date
from typing import Optional
from . import models, schemas


def get_applications(
    db: Session,
    applicant_name: Optional[str] = None,
    application_date_from: Optional[date] = None,
    application_date_to: Optional[date] = None,
    application_type: Optional[str] = None,
    limit: int = 20,
) -> tuple[list[models.Application], int]:
    query = db.query(models.Application)

    if applicant_name:
        query = query.filter(
            models.Application.applicant_name.contains(applicant_name.strip())
        )
    if application_date_from:
        query = query.filter(
            models.Application.application_date >= application_date_from
        )
    if application_date_to:
        query = query.filter(
            models.Application.application_date <= application_date_to
        )
    if application_type:
        query = query.filter(
            models.Application.application_type == application_type
        )

    total_count = query.count()
    items = (
        query.order_by(models.Application.application_date.desc())
        .limit(limit)
        .all()
    )
    return items, total_count


def get_application(db: Session, application_id: int) -> Optional[models.Application]:
    return (
        db.query(models.Application)
        .filter(models.Application.application_id == application_id)
        .first()
    )


def create_application(
    db: Session, payload: schemas.ApplicationCreate
) -> models.Application:
    app = models.Application(
        title=payload.title,
        applicant_name=payload.applicant_name,
        department=payload.department,
        application_type=payload.application_type,
        application_date=payload.application_date,
        amount=payload.amount,
        description=payload.description,
        status="申請中",
    )
    db.add(app)
    db.commit()
    db.refresh(app)
    return app


def approve_application(
    db: Session, application_id: int
) -> Optional[models.Application]:
    app = get_application(db, application_id)
    if app is None:
        return None
    app.status = "承認済"
    app.rejection_reason = None
    from datetime import datetime
    app.updated_at = datetime.now()
    db.commit()
    db.refresh(app)
    return app


def reject_application(
    db: Session, application_id: int, rejection_reason: str
) -> Optional[models.Application]:
    app = get_application(db, application_id)
    if app is None:
        return None
    app.status = "差戻し"
    app.rejection_reason = rejection_reason
    from datetime import datetime
    app.updated_at = datetime.now()
    db.commit()
    db.refresh(app)
    return app
