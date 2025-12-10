from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas
from ..database import get_db
import csv
import io
from datetime import datetime

router = APIRouter(
    prefix="/logs",
    tags=["logs"],
)

@router.post("/upload", response_model=schemas.LogUploadResponse)
async def upload_logs(file: UploadFile = File(...), db: Session = Depends(get_db)):
    content = await file.read()
    decoded_content = content.decode("utf-8")
    csv_reader = csv.DictReader(io.StringIO(decoded_content))
    
    events_ingested = 0
    unique_ips = set()
    
    for row in csv_reader:
        # Expected columns: timestamp, source_ip, destination_asset_id, event_type, raw_data
        try:
            ts = datetime.fromisoformat(row["timestamp"])
            src_ip = row["source_ip"]
            dest_id = int(row["destination_asset_id"])
            evt_type = row["event_type"]
            raw = row.get("raw_data", "")
            
            # Check if IP Intel exists, if not create placeholder
            ip_intel = db.query(models.IpIntel).filter(models.IpIntel.ip == src_ip).first()
            if not ip_intel:
                # Simple mock geo-location for simulation
                import random
                # Rough lat/longs for common countries
                geo_map = {
                    "US": ("37.0902", "-95.7129"),
                    "CN": ("35.8617", "104.1954"),
                    "RU": ("61.5240", "105.3188"),
                    "IN": ("20.5937", "78.9629"),
                    "BR": ("-14.2350", "-51.9253"),
                    "DE": ("51.1657", "10.4515"),
                }
                country = random.choice(list(geo_map.keys()))
                lat, lon = geo_map[country]
                
                # Add some jitter so they don't all stack exactly
                lat = str(float(lat) + random.uniform(-5, 5))
                lon = str(float(lon) + random.uniform(-5, 5))

                ip_intel = models.IpIntel(
                    ip=src_ip, 
                    reputation_score=random.randint(10, 80), 
                    is_known_malicious=random.choice([True, False]),
                    country=country,
                    latitude=lat,
                    longitude=lon,
                    asn_description=f"Simulated ISP {random.randint(100,999)}"
                )
                db.add(ip_intel)
                db.commit()
                db.refresh(ip_intel)
            
            unique_ips.add(src_ip)
            
            log_event = models.LogEvent(
                timestamp=ts,
                source_ip=src_ip,
                destination_asset_id=dest_id,
                event_type=evt_type,
                raw_data=raw,
                ip_intel_id=ip_intel.id
            )
            db.add(log_event)
            events_ingested += 1
            
        except Exception as e:
            print(f"Error parsing row {row}: {e}")
            continue
            
    db.commit()
    
    return {"events_ingested": events_ingested, "unique_ips": len(unique_ips)}

@router.delete("/clear")
async def clear_logs(db: Session = Depends(get_db)):
    # Delete findings first due to FK constraints
    db.query(models.TriageFinding).delete()
    # Delete log events
    db.query(models.LogEvent).delete()
    # Delete IP Intel (clears the map)
    db.query(models.IpIntel).delete()
    
    db.commit()
    return {"message": "All logs and threat data cleared"}
