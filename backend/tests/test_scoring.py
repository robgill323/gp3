from app.services import scoring
from app.models import Asset, IpIntel

def test_cyber_risk_score():
    ip_intel = IpIntel(reputation_score=50, is_known_malicious=True, asn_description="AWS Hosting")
    # Base 50 + 30 (malicious) + 10 (hosting) = 90
    score = scoring.calculate_cyber_risk_score(ip_intel, "unknown")
    assert score == 90
    
    # +10 for login_attempt = 100
    score = scoring.calculate_cyber_risk_score(ip_intel, "login_attempt")
    assert score == 100

def test_bio_impact_score():
    asset = Asset(criticality_level="high", asset_type="clinical", is_sole_source=True)
    # High (70) + Clinical (10) + Sole Source (10) = 90
    score = scoring.calculate_bio_impact_score(asset)
    assert score == 90

def test_final_score():
    # 90 * 90 / 100 = 81
    score = scoring.calculate_final_score(90, 90)
    assert score == 81
    assert scoring.get_severity_label(score) == "critical"
