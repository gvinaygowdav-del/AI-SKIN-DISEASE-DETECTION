from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship

from database import Base


class PatientProfile(Base):
    __tablename__ = "patient_profiles"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        unique=True
    )

    age = Column(
        Integer,
        nullable=True
    )

    gender = Column(
        String(20),
        nullable=True
    )

    phone = Column(
        String(20),
        nullable=True
    )

    medical_history = Column(
        Text,
        nullable=True
    )

    user = relationship(
        "User",
        back_populates="patient_profile"
    )