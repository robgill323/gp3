from ..models import Asset, IpIntel, LogEvent

def calculate_cyber_risk_score(ip_intel: IpIntel, event_type: str, event_count: int = 1) -> int:
    score = ip_intel.reputation_score if ip_intel.reputation_score else 10
    
    if ip_intel.is_known_malicious:
        score += 30
    
    if ip_intel.asn_description:
        asn = ip_intel.asn_description.lower()
        if any(x in asn for x in ["aws", "azure", "ovh", "digitalocean", "vpn", "hosting"]):
            score += 10
            
    if event_type == "login_attempt":
        score += 10
    elif event_type == "scan":
        score += 15
        
    if event_count > 5: # Arbitrary N=5 for "many events"
        score += 15
        
    return min(100, max(0, score))

def calculate_bio_impact_score(asset: Asset) -> int:
    score = 0
    crit = asset.criticality_level.lower()
    if crit == "low":
        score = 10
    elif crit == "medium":
        score = 40
    elif crit == "high":
        score = 70
    elif crit == "critical":
        score = 90
        
    if asset.asset_type in ["clinical", "lab_instrument", "biomanufacturing_controller", "food_ag_system"]:
        score += 10
        
    if asset.is_sole_source:
        score += 10
        
    return min(100, max(0, score))

def calculate_final_score(cyber_score: int, bio_score: int) -> int:
    return int(round((cyber_score / 100.0) * bio_score))

def get_severity_label(final_score: int) -> str:
    if final_score <= 30:
        return "low"
    elif final_score <= 60:
        return "medium"
    elif final_score <= 80:
        return "high"
    else:
        return "critical"

def get_recommended_action(severity: str) -> str:
    if severity == "low":
        return "Monitor only; log for future correlation. No immediate action required."
    elif severity == "medium":
        return "Increase monitoring; verify configuration for this asset; consider rate-limiting or geo-based filtering if pattern persists."
    elif severity == "high":
        return "Notify local security/IT; add targeted firewall rules or segmentation; verify system integrity. Consider escalating to Bio-ISAC Tier-2."
    elif severity == "critical":
        return "Immediate review by local security/IT and clinical/operations leadership. Implement network segmentation, extra monitoring, and notify Bio-ISAC Tier-2. Avoid abrupt shutdowns of critical systems; coordinate any changes with clinical/operational stakeholders."
    return "Unknown severity"

def generate_explanation(ip_intel: IpIntel, asset: Asset, event_type: str) -> str:
    parts = []
    if ip_intel.is_known_malicious:
        parts.append("Known malicious IP")
    if ip_intel.asn_description and "hosting" in ip_intel.asn_description.lower():
        parts.append("from hosting provider")
    
    parts.append(f"performing {event_type}")
    parts.append(f"on {asset.criticality_level} criticality {asset.asset_type}")
    
    if asset.is_sole_source:
        parts.append("(sole-source)")
        
    return " ".join(parts)
