import os
import time
import requests
import re

# Configuration
API_URL = "http://localhost:5000/predict"
FIREWALL_API_URL = "https://mock-firewall.bank.local/api/v1/block_ip" # Mock Endpoint
O365_GRAPH_API = "https://graph.microsoft.com/v1.0/me/messages" # Mock Endpoint

def fetch_unprocessed_emails():
    """
    In a real scenario, this connects to an IMAP server, MS Graph API (O365), 
    or an S3 bucket where incoming emails are journaled for inspection.
    We return mock data here for demonstration.
    """
    print("[+] Checking mail queue for new emails...")
    time.sleep(1) # Simulate network delay
    return [
        {
            "id": "MSG_982347X",
            "sender": "admin@paypa1-security.com",
            "content": "Return-Path: <admin@paypa1-security.com>\nSubject: Urgent: Account Suspended\n\nYour account has been suspended. Please click http://192.168.1.55/login immediately to verify your identity. If you do not verify, your funds will be frozen."
        }
    ]

def analyze_with_ml_sandbox(email_content):
    """
    Sends the email to our ML API for static analysis.
    In a full enterprise setup, you would also submit attachments to 
    a sandbox (like Cuckoo or Palo Alto WildFire) in this step.
    """
    print("[~] Sending email to ML Analyzer (Sandbox Environment)...")
    try:
        response = requests.post(API_URL, json={"email_text": email_content}, timeout=10)
        if response.status_code == 200:
            return response.json()
    except Exception as e:
        print(f"[-] Failed to reach ML API. Is app.py running? Error: {e}")
    return None

def block_ip_on_firewall(ip_address):
    """
    Simulates an API call to a Palo Alto, Fortinet, or CheckPoint firewall.
    """
    print(f"[!] ENFORCEMENT: API call to Firewall -> Blocking IP {ip_address}...")
    # requests.post(FIREWALL_API_URL, json={"ip": ip_address, "action": "block"})
    time.sleep(1) 
    print(f"    -> SUCCESS: {ip_address} has been blackholed globally.")

def quarantine_email(msg_id):
    """
    Simulates an API call to Proofpoint, Mimecast, or O365 to delete/quarantine the email.
    """
    print(f"[!] ENFORCEMENT: API call to Email Gateway -> Quarantining message {msg_id}...")
    time.sleep(1)
    print(f"    -> SUCCESS: Message {msg_id} removed from all user inboxes.")

def run_pipeline():
    emails = fetch_unprocessed_emails()
    if not emails:
        return

    for msg in emails:
        print(f"\n--- Processing Message {msg['id']} ---")
        analysis = analyze_with_ml_sandbox(msg['content'])
        
        if not analysis:
            continue
            
        threat_score = analysis.get("confidence", 0)
        risk_level = analysis.get("risk_level", "LOW")
        print(f"[*] Analysis Complete. Threat Score: {threat_score}% | Risk: {risk_level}")
        
        if risk_level in ["HIGH", "CRITICAL"]:
            print(f"[!] THREAT DETECTED. Triggering Automated SOAR Playbook...")
            
            # Action 1: Quarantine the email
            quarantine_email(msg['id'])
            
            # Action 2: Extract IOCs (Indicators of Compromise) and Block
            # We extract IPs from the body using regex as a demonstration
            ips = re.findall(r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}', msg['content'])
            for ip in set(ips):
                block_ip_on_firewall(ip)
                
            print("[+] Incident automatically mitigated. SOC ticket created and auto-closed.")
        else:
            print("[+] Email marked as safe. Delivered to inbox.")

if __name__ == "__main__":
    print("=== PhishGuard Automated SOAR Daemon Started ===")
    print("Simulating Enterprise Security Automation Pipeline...\n")
    try:
        while True:
            run_pipeline()
            print("\n[zZz] Waiting for next polling cycle (15s). Press Ctrl+C to stop...\n")
            time.sleep(15)
    except KeyboardInterrupt:
        print("\nDaemon stopped by user.")
