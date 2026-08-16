from database import engine, Base

from models.user import User
from models.patient import PatientProfile
from models.skin_image import SkinImage


print("Creating database tables...")


Base.metadata.create_all(bind=engine)


print("Database tables created successfully!")