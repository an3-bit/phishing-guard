import os
import joblib
import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from utils.preprocessor import preprocess_text
from utils.feature_extractor import extract_features
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_sqlalchemy import SQLAlchemy

# Load environment variables from .env
load_dotenv()

app = Flask(__name__)

# Config DB for Logging (Robustness)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///logs.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

class PredictionLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    timestamp = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    label = db.Column(db.String(50))
    threat_score = db.Column(db.Float)
    word_count = db.Column(db.Integer)
    is_eml = db.Column(db.Boolean)
    ip_address = db.Column(db.String(50))

with app.app_context():
    db.create_all()

# Enable CORS
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
CORS(app, resources={r"/*": {"origins": frontend_url}})

# Rate Limiter
limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["200 per day", "50 per hour"],
    storage_uri="memory://"
)

# Load the model once at startup
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model', 'phishing_classifier.pkl')
try:
    model = joblib.load(MODEL_PATH)
except Exception as e:
    print(f"[{datetime.datetime.now()}] Warning: Failed to load model at {MODEL_PATH}: {e}")
    model = None

@app.route('/', methods=['GET'])
def health_check():
    return jsonify({
        "status": "ok",
        "message": "Phishing Detector API is running"
    })

@app.route('/predict', methods=['POST'])
@limiter.limit("20 per minute")
def predict():
    try:
        data = request.get_json()
        
        if not data or 'email_text' not in data:
            return jsonify({"error": "Missing email_text field"}), 400
            
        email_text = data.get('email_text', '').strip()
        
        if not email_text:
            return jsonify({"error": "email_text cannot be empty"}), 400
            
        if len(email_text) < 20:
            return jsonify({"error": "Text too short to classify meaningfully"}), 400
            
        # Extract metadata features and the pure body
        features, body_text = extract_features(email_text)
        
        # Clean the text using the extracted body
        cleaned_text = preprocess_text(body_text)
        
        # Word counts
        word_count = len(body_text.split())
        processed_word_count = len(cleaned_text.split())
        
        if not model:
            raise RuntimeError("Model not loaded. Please ensure phishing_classifier.pkl exists in backend/model/")

        # Predict using the model
        prediction = model.predict([cleaned_text])[0]
        probabilities = model.predict_proba([cleaned_text])[0]
        
        # Calculate Threat Score (0.0 to 1.0)
        # We define Threat Score as the probability of the email being phishing
        phishing_prob = probabilities[1]
        
        # Heuristic rules to boost threat score based on extracted features
        risk_score_boost = (features["suspicious_urls"] * 0.10) + (features["urgency_score"] * 0.05)
        if features["header_mismatch"]:
            risk_score_boost += 0.20
            
        phishing_prob += risk_score_boost
        phishing_prob = min(0.999, max(0.001, phishing_prob)) # Cap between 0.1% and 99.9%
        threat_score = round(phishing_prob * 100, 1) # Convert to percentage
        
        # Classify into 4 SOC Tiers
        if threat_score >= 85:
            risk_level = "CRITICAL"
            label = "PHISHING"
            message = "High-confidence phishing attempt. Critical indicators such as malicious URLs, urgency, or spoofed headers detected."
            actions = [
                "Immediately quarantine the email from all user inboxes across the tenant.",
                "Block the sender's domain and any extracted IP addresses at the Secure Email Gateway.",
                "Check firewall and proxy logs to verify if any users clicked the suspicious URLs.",
                "If any clicks are detected, force an immediate password reset and isolate the affected endpoint."
            ]
        elif threat_score >= 60:
            risk_level = "HIGH"
            label = "PHISHING"
            message = "Likely phishing. Contains highly suspicious patterns or keywords frequently used in attacks."
            actions = [
                "Quarantine the email pending manual review by the SOC.",
                "Verify the sender's identity through an out-of-band channel (e.g., phone call).",
                "Extract and analyze all embedded URLs in a secure sandboxed environment.",
                "Monitor for similar emails arriving from different sender IPs."
            ]
        elif threat_score >= 35:
            risk_level = "MEDIUM"
            label = "SUSPICIOUS"
            message = "Ambiguous indicators. Contains some risk factors (like urgency) but lacks definitive malicious payloads."
            actions = [
                "Deliver to the user's Spam/Junk folder automatically.",
                "If delivered to inbox, prepend a [CAUTION] banner to the subject line.",
                "Instruct the user not to click links or download attachments until verified.",
                "Add sender to a temporary watch list for behavioral monitoring."
            ]
        else:
            risk_level = "LOW"
            label = "SAFE"
            message = "No significant phishing indicators detected. The content and metadata appear legitimate."
            actions = [
                "Deliver email normally to the user's inbox.",
                "No further incident response required at this time.",
                "Rely on standard endpoint protection."
            ]
                
        # Log to DB
        try:
            new_log = PredictionLog(
                label=label,
                threat_score=threat_score,
                word_count=word_count,
                is_eml=features["is_eml"],
                ip_address=request.remote_addr
            )
            db.session.add(new_log)
            db.session.commit()
        except Exception as e:
            print(f"Failed to log to DB: {e}")

        return jsonify({
            "label": label,
            "confidence": threat_score, # Threat Score Percentage
            "risk_level": risk_level,
            "message": message,
            "actions": actions, # Playbook
            "word_count": word_count,
            "processed_word_count": processed_word_count,
            "features": features,
            "suspicious_words": features["suspicious_words_found"],
            "body_text": body_text 
        })
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": "Internal server error", "detail": str(e)}), 500

if __name__ == '__main__':
    debug_mode = os.getenv('FLASK_DEBUG', 'false').lower() == 'true'
    app.run(host='0.0.0.0', port=5000, debug=debug_mode)
