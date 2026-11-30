import time
import requests

class DevOpsAgent:
    def __init__(self, target_url="http://localhost:80"):
        self.target_url = target_url
        self.status = "monitoring"

    def analyze_health(self):
        try:
            res = requests.get(f"{self.target_url}/health", timeout=2)
            return res.status_code == 200
        except Exception:
            return False

    def trigger_auto_heal(self):
        print("[AI Pilot] Anomaly detected! Initiating automated traffic switch...")
        requests.post("http://localhost:8000/api/ai/heal", json={"trigger": "anomaly"})

if __name__ == "__main__":
    agent = DevOpsAgent()
    print("DevOps AI Pilot initialized and listening...")
