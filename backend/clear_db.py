import sys
import os

# Add the current directory to sys.path to make imports work
sys.path.append(os.getcwd())

from app.database import SessionLocal, engine
from app import models

def clear_data():
    db = SessionLocal()
    try:
        print("Clearing TriageFindings...")
        db.query(models.TriageFinding).delete()
        
        print("Clearing LogEvents...")
        db.query(models.LogEvent).delete()
        
        print("Clearing IpIntel...")
        db.query(models.IpIntel).delete()
        
        db.commit()
        print("All threat logs and data cleared successfully.")
    except Exception as e:
        print(f"Error clearing database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    clear_data()
