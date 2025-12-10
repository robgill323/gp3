from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class AssetBase(BaseModel):
    name: str
    asset_type: str
    criticality_level: str
    is_sole_source: bool
    description: Optional[str] = None

class AssetCreate(AssetBase):
    pass

class Asset(AssetBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

class IpIntelBase(BaseModel):
    ip: str
    country: Optional[str] = None
    latitude: Optional[str] = None
    longitude: Optional[str] = None
    asn_description: Optional[str] = None
    reputation_score: int = 0
    is_known_malicious: bool = False

class IpIntel(IpIntelBase):
    id: int
    last_updated: datetime
    model_config = ConfigDict(from_attributes=True)

class LogEventBase(BaseModel):
    timestamp: datetime
    source_ip: str
    destination_asset_id: int
    event_type: str
    raw_data: Optional[str] = None

class LogEventCreate(LogEventBase):
    pass

class LogEvent(LogEventBase):
    id: int
    ip_intel_id: Optional[int] = None
    model_config = ConfigDict(from_attributes=True)

class TriageFindingBase(BaseModel):
    cyber_risk_score: int
    bio_impact_score: int
    final_score: int
    severity_label: str
    recommended_action: str
    explanation: str

class TriageFinding(TriageFindingBase):
    id: int
    log_event_id: int
    ip_intel_id: int
    asset: Optional[Asset] = None 
    ip_intel: Optional[IpIntel] = None
    log_event: Optional[LogEvent] = None
    
    model_config = ConfigDict(from_attributes=True)

class LogUploadResponse(BaseModel):
    events_ingested: int
    unique_ips: int
