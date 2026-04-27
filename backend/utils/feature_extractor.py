import re
import email

URGENT_WORDS = {"immediate", "urgent", "action required", "suspended", "verify", "password", "security", "alert", "frozen", "locked"}

def extract_features(raw_text):
    features = {
        "url_count": 0,
        "suspicious_urls": 0,
        "urgency_score": 0,
        "header_mismatch": False,
        "suspicious_words_found": [],
        "is_eml": False
    }
    
    # Check if it looks like a raw EML with headers
    is_eml = raw_text.startswith("Return-Path:") or "Subject:" in raw_text[:500] or "From:" in raw_text[:500]
    features["is_eml"] = is_eml
    
    body = raw_text
    
    if is_eml:
        msg = email.message_from_string(raw_text)
        from_header = msg.get("From", "")
        reply_to = msg.get("Reply-To", "")
        
        if reply_to and from_header:
            # simple check: if reply-to domain differs from from domain
            from_domain = from_header.split("@")[-1].strip("> ") if "@" in from_header else ""
            reply_domain = reply_to.split("@")[-1].strip("> ") if "@" in reply_to else ""
            if from_domain and reply_domain and from_domain != reply_domain:
                features["header_mismatch"] = True
                
        # Extract body
        if msg.is_multipart():
            for part in msg.walk():
                if part.get_content_type() == "text/plain":
                    payload = part.get_payload(decode=True)
                    if payload:
                        body = payload.decode(errors="ignore")
                    break
        else:
            payload = msg.get_payload(decode=True)
            if payload:
                body = payload.decode(errors="ignore")
            
        if not body:
            body = raw_text # fallback
            
    # Find URLs
    urls = re.findall(r'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\(\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+', body)
    features["url_count"] = len(urls)
    
    for url in urls:
        # IP address in URL
        if re.search(r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}', url):
            features["suspicious_urls"] += 1
            
    # Urgency words
    lower_body = body.lower()
    for word in URGENT_WORDS:
        if word in lower_body:
            features["urgency_score"] += 1
            features["suspicious_words_found"].append(word)
            
    return features, body
