from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas
from ..database import get_db
from datetime import datetime
import random
from sqlalchemy import func, desc

router = APIRouter(
    prefix="/ipintel",
    tags=["ipintel"],
)

@router.get("/stats")
def get_ip_intel_stats(db: Session = Depends(get_db)):
    # Top Countries
    top_countries = db.query(
        models.IpIntel.country, 
        func.count(models.IpIntel.id).label('count')
    ).group_by(models.IpIntel.country).order_by(desc('count')).limit(5).all()
    
    # Top ASNs
    top_asns = db.query(
        models.IpIntel.asn_description, 
        func.count(models.IpIntel.id).label('count')
    ).group_by(models.IpIntel.asn_description).order_by(desc('count')).limit(5).all()
    
    return {
        "top_countries": [{"country": c, "count": count} for c, count in top_countries],
        "top_asns": [{"asn": a, "count": count} for a, count in top_asns]
    }

@router.get("/", response_model=list[schemas.IpIntel])
def get_all_ip_intel(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.IpIntel).offset(skip).limit(limit).all()

@router.post("/enrich/{ip}", response_model=schemas.IpIntel)
def enrich_ip(ip: str, db: Session = Depends(get_db)):
    ip_intel = db.query(models.IpIntel).filter(models.IpIntel.ip == ip).first()
    if not ip_intel:
        ip_intel = models.IpIntel(ip=ip)
        db.add(ip_intel)
    
    # Mock enrichment logic
    # In a real app, this would call an external API
    
    # Deterministic mock based on IP string hash to be consistent
    seed = sum(ord(c) for c in ip)
    random.seed(seed)
    
    ip_intel.country = random.choice(["US", "CN", "RU", "DE", "BR", "IN"])
    ip_intel.asn_description = random.choice(["AWS", "Google Cloud", "Comcast", "China Telecom", "DigitalOcean", "Residential ISP"])
    ip_intel.reputation_score = random.randint(0, 100)
    ip_intel.is_known_malicious = ip_intel.reputation_score > 80
    ip_intel.last_updated = datetime.utcnow()
    
    db.commit()
    db.refresh(ip_intel)
    return ip_intel
