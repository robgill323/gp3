from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from .. import models, schemas
from ..database import get_db
from ..services import scoring
from datetime import datetime, timedelta

router = APIRouter(
    prefix="/triage",
    tags=["triage"],
)

@router.post("/run", response_model=List[schemas.TriageFinding])
def run_triage(db: Session = Depends(get_db)):
    # Get recent log events (e.g., last 24 hours)
    # For prototype, let's just process all events that don't have a finding yet, or re-process all.
    # Let's re-process all recent ones to allow for updates.
    
    cutoff = datetime.utcnow() - timedelta(hours=24)
    recent_events = db.query(models.LogEvent).filter(models.LogEvent.timestamp >= cutoff).all()
    
    findings = []
    
    for event in recent_events:
        # Ensure we have asset and ip_intel
        asset = db.query(models.Asset).filter(models.Asset.id == event.destination_asset_id).first()
        ip_intel = db.query(models.IpIntel).filter(models.IpIntel.id == event.ip_intel_id).first()
        
        if not asset or not ip_intel:
            continue
            
        # Calculate scores
        # Count events from this IP in last 24h
        event_count = db.query(models.LogEvent).filter(
            models.LogEvent.source_ip == event.source_ip,
            models.LogEvent.timestamp >= cutoff
        ).count()
        
        cyber_score = scoring.calculate_cyber_risk_score(ip_intel, event.event_type, event_count)
        bio_score = scoring.calculate_bio_impact_score(asset)
        final_score = scoring.calculate_final_score(cyber_score, bio_score)
        severity = scoring.get_severity_label(final_score)
        action = scoring.get_recommended_action(severity)
        explanation = scoring.generate_explanation(ip_intel, asset, event.event_type)
        
        # Create or update finding
        finding = db.query(models.TriageFinding).filter(models.TriageFinding.log_event_id == event.id).first()
        if not finding:
            finding = models.TriageFinding(
                log_event_id=event.id,
                ip_intel_id=ip_intel.id
            )
            db.add(finding)
            
        finding.cyber_risk_score = cyber_score
        finding.bio_impact_score = bio_score
        finding.final_score = final_score
        finding.severity_label = severity
        finding.recommended_action = action
        finding.explanation = explanation
        
        findings.append(finding)
        
    db.commit()
    
    # Return sorted by final_score descending
    return sorted(findings, key=lambda x: x.final_score, reverse=True)

@router.get("/findings", response_model=List[schemas.TriageFinding])
def get_findings(
    severity: Optional[str] = None,
    asset_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.TriageFinding)
    
    if severity:
        query = query.filter(models.TriageFinding.severity_label == severity)
    
    if asset_id:
        # Join with LogEvent to filter by asset_id
        query = query.join(models.LogEvent).filter(models.LogEvent.destination_asset_id == asset_id)
        
    findings = query.options(
        joinedload(models.TriageFinding.log_event).joinedload(models.LogEvent.asset),
        joinedload(models.TriageFinding.ip_intel)
    ).order_by(models.TriageFinding.final_score.desc()).all()
    return findings
