from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.user_preference import UserPreference
from app.schemas.auth import UserPreferenceOut, UserPreferenceUpdate

router = APIRouter(prefix="/preferences", tags=["Preferences"])


@router.get("", response_model=UserPreferenceOut)
def get_preferences(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> UserPreferenceOut:
    """Fetch persisted UI preferences for the authenticated user."""
    pref = db.query(UserPreference).filter(UserPreference.user_id == current_user.id).first()
    if not pref:
        pref = UserPreference(user_id=current_user.id, theme_mode="light", table_page_size=25)
        db.add(pref)
        db.commit()
        db.refresh(pref)
    return UserPreferenceOut.model_validate(pref)


@router.patch("", response_model=UserPreferenceOut)
def update_preferences(
    payload: UserPreferenceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> UserPreferenceOut:
    """Update persisted UI preferences for the authenticated user."""
    pref = db.query(UserPreference).filter(UserPreference.user_id == current_user.id).first()
    if not pref:
        pref = UserPreference(user_id=current_user.id, theme_mode="light", table_page_size=25)
        db.add(pref)
        db.flush()

    if payload.theme_mode is not None:
        pref.theme_mode = payload.theme_mode
    if payload.table_page_size is not None:
        pref.table_page_size = payload.table_page_size

    db.commit()
    db.refresh(pref)
    return UserPreferenceOut.model_validate(pref)
