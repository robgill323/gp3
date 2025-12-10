import requests
import time
import random
from datetime import datetime
import io

# Configuration
API_URL = "http://localhost:8000"
ASSETS_URL = f"{API_URL}/assets"
UPLOAD_URL = f"{API_URL}/logs/upload"

# Simulation Data
EVENT_TYPES = [
    "port_scan", "login_attempt", "file_access", "malware_signature", 
    "connection_attempt", "privilege_escalation", "data_exfiltration"
]

# Some "Known" IPs to simulate recurring threats
KNOWN_IPS = [
    "45.33.22.11", "192.168.1.50", "10.0.0.5", "203.0.113.42", 
    "198.51.100.23", "172.16.0.1", "8.8.8.8", "1.1.1.1"
]

def get_assets():
    """Fetch existing assets to ensure we target valid IDs."""
    try:
        response = requests.get(ASSETS_URL)
        if response.status_code == 200:
            assets = response.json()
            return [a['id'] for a in assets]
    except Exception as e:
        print(f"⚠️ Could not fetch assets: {e}")
    return list(range(1, 6)) # Fallback to IDs 1-5

def generate_log_line(asset_ids):
    """Generates a single CSV line representing a log event."""
    timestamp = datetime.now().isoformat()
    
    # 70% chance of picking a known IP (to build history), 30% random new IP
    if random.random() < 0.7:
        source_ip = random.choice(KNOWN_IPS)
    else:
        source_ip = f"{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}"
        
    destination_id = random.choice(asset_ids)
    event_type = random.choice(EVENT_TYPES)
    
    # Simulate raw log data
    raw_data = f"src={source_ip} dst_id={destination_id} proto=TCP len={random.randint(40, 1500)} msg={event_type} detected"
    
    # CSV Format: timestamp, source_ip, destination_asset_id, event_type, raw_data
    return f"{timestamp},{source_ip},{destination_id},{event_type},{raw_data}"

def run_simulation():
    print("🚀 Starting Bio-IP Traffic Simulator...")
    print(f"Targeting API: {API_URL}")
    
    asset_ids = get_assets()
    print(f"🎯 Targeting {len(asset_ids)} assets.")

    try:
        while True:
            # Generate a single log event
            csv_header = "timestamp,source_ip,destination_asset_id,event_type,raw_data\n"
            log_line = generate_log_line(asset_ids)
            csv_content = csv_header + log_line
            
            # Create a file-like object in memory
            files = {
                'file': ('streamed_log.csv', io.StringIO(csv_content), 'text/csv')
            }
            
            # Send to API
            try:
                response = requests.post(UPLOAD_URL, files=files)
                if response.status_code == 200:
                    print(f"✅ Sent event: {log_line.split(',')[3]} from {log_line.split(',')[1]}")
                else:
                    print(f"❌ Failed to send: {response.status_code} - {response.text}")
            except Exception as e:
                print(f"❌ Connection error: {e}")

            # Wait for a random interval (simulating irregular traffic)
            sleep_time = random.uniform(2, 5)
            time.sleep(sleep_time)
            
    except KeyboardInterrupt:
        print("\n🛑 Simulation stopped.")

if __name__ == "__main__":
    run_simulation()
