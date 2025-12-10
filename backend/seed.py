from app.database import SessionLocal, engine, Base
from app import models
from datetime import datetime, timedelta

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# Assets
assets = [
    models.Asset(name="PCR Machine 1", asset_type="lab_instrument", criticality_level="high", is_sole_source=True, description="Main PCR for COVID testing"),
    models.Asset(name="Reception PC", asset_type="it_infrastructure", criticality_level="low", is_sole_source=False, description="Front desk computer"),
    models.Asset(name="Bio-Reactor Controller", asset_type="biomanufacturing_controller", criticality_level="critical", is_sole_source=True, description="Controls fermentation process"),
]

for a in assets:
    if not db.query(models.Asset).filter(models.Asset.name == a.name).first():
        db.add(a)
db.commit()

# IpIntel
ips = [
    models.IpIntel(ip="192.168.1.100", reputation_score=0, is_known_malicious=False, asn_description="Internal"),
    models.IpIntel(ip="45.33.22.11", reputation_score=80, is_known_malicious=True, asn_description="DigitalOcean Droplet"),
    models.IpIntel(ip="1.2.3.4", reputation_score=20, is_known_malicious=False, asn_description="Residential ISP"),
]

for i in ips:
    if not db.query(models.IpIntel).filter(models.IpIntel.ip == i.ip).first():
        db.add(i)
db.commit()

# LogEvents
# Need IDs
assets = db.query(models.Asset).all()
ips = db.query(models.IpIntel).all()

events = [
    models.LogEvent(timestamp=datetime.utcnow(), source_ip=ips[1].ip, destination_asset_id=assets[0].id, event_type="scan", ip_intel_id=ips[1].id),
    models.LogEvent(timestamp=datetime.utcnow(), source_ip=ips[1].ip, destination_asset_id=assets[2].id, event_type="login_attempt", ip_intel_id=ips[1].id),
    models.LogEvent(timestamp=datetime.utcnow(), source_ip=ips[2].ip, destination_asset_id=assets[1].id, event_type="api_call", ip_intel_id=ips[2].id),
]

for e in events:
    db.add(e)
db.commit()

print("Seeded successfully.")
db.close()
