from sqlalchemy import Column, Integer, String, Boolean, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    asset_type = Column(String)  # "clinical", "lab_instrument", etc.
    criticality_level = Column(String)  # "low", "medium", "high", "critical"
    is_sole_source = Column(Boolean, default=False)
    description = Column(Text, nullable=True)

    log_events = relationship("LogEvent", back_populates="asset")

class IpIntel(Base):
    __tablename__ = "ip_intel"

    id = Column(Integer, primary_key=True, index=True)
    ip = Column(String, unique=True, index=True)
    country = Column(String, nullable=True)
    latitude = Column(String, nullable=True)
    longitude = Column(String, nullable=True)
    asn_description = Column(String, nullable=True)
    reputation_score = Column(Integer, default=0)  # 0-100
    is_known_malicious = Column(Boolean, default=False)
    last_updated = Column(DateTime, default=datetime.utcnow)

    log_events = relationship("LogEvent", back_populates="ip_intel")
    triage_findings = relationship("TriageFinding", back_populates="ip_intel")

class LogEvent(Base):
    __tablename__ = "log_events"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    source_ip = Column(String, ForeignKey("ip_intel.ip")) # Linking by IP string for simplicity in ingestion, but ideally FK to ID. 
    # However, the prompt says "LogEvent... source_ip (string)". 
    # To make relationships work nicely with IpIntel, I'll add a FK to IpIntel.id if possible, 
    # or just keep source_ip as string and join manually. 
    # The prompt says "For each unique IP... Look up existing IpIntel".
    # Let's make source_ip a string, but also have a relationship if we can.
    # Actually, let's stick to the prompt's fields strictly, but add a relationship for convenience if we can.
    # Prompt: "source_ip (string)".
    # Prompt: "TriageFinding... ip_intel_id (FK -> IpIntel.id)".
    # So LogEvent doesn't strictly need a FK to IpIntel, but TriageFinding does.
    # But wait, "For each LogEvent, ties to: its Asset, its IpIntel".
    # So it's better if LogEvent has a link to IpIntel.
    # I will add `ip_intel_id` to LogEvent to make it cleaner, or just join on string.
    # Let's stick to the prompt fields for LogEvent: "source_ip (string)".
    # I will add a relationship property that joins on source_ip if SQLAlchemy supports it easily, 
    # or I'll just handle it in the service layer.
    # Actually, for TriageFinding, we need `log_event_id` and `ip_intel_id`.
    
    source_ip = Column(String, index=True)
    destination_asset_id = Column(Integer, ForeignKey("assets.id"))
    event_type = Column(String)
    raw_data = Column(Text, nullable=True)

    asset = relationship("Asset", back_populates="log_events")
    
    # We can try to link IpIntel via source_ip if we want, but let's keep it simple.
    # I'll add a foreign key to IpIntel for easier navigation if I can, but the prompt defined source_ip as string.
    # I will add `ip_intel_id` as a nullable FK to help with the "ties to" requirement, 
    # or just rely on the string match.
    # Let's add `ip_intel_id` to LogEvent as an enhancement for performance, 
    # but I'll populate it during ingestion.
    ip_intel_id = Column(Integer, ForeignKey("ip_intel.id"), nullable=True)
    ip_intel = relationship("IpIntel", back_populates="log_events")


class TriageFinding(Base):
    __tablename__ = "triage_findings"

    id = Column(Integer, primary_key=True, index=True)
    log_event_id = Column(Integer, ForeignKey("log_events.id"))
    ip_intel_id = Column(Integer, ForeignKey("ip_intel.id"))
    
    cyber_risk_score = Column(Integer)
    bio_impact_score = Column(Integer)
    final_score = Column(Integer)
    severity_label = Column(String)
    recommended_action = Column(Text)
    explanation = Column(Text)

    log_event = relationship("LogEvent")
    ip_intel = relationship("IpIntel", back_populates="triage_findings")

    @property
    def asset(self):
        return self.log_event.asset if self.log_event else None
