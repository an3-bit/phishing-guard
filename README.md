# PhishGuard - Enterprise Phishing Detector & SOAR Automation

A full-stack, enterprise-grade machine learning application designed for Security Operations Centers (SOC) in financial institutions. It classifies phishing emails, extracts Indicators of Compromise (IOCs), and simulates a Security Orchestration, Automation, and Response (SOAR) pipeline.

![PhishGuard Demo]
<img width="3834" height="1722" alt="image" src="https://github.com/user-attachments/assets/4490bef1-5c5f-48db-a5f7-12eb3b6da4e9" />


## Tech Stack
- **Backend:** Flask, scikit-learn, joblib, NLTK, Flask-Limiter, Flask-SQLAlchemy, python-dotenv
- **Frontend:** React, Vite, Tailwind CSS, lucide-react
- **Automation:** Python Daemon for SOAR simulation

## Key Features

### 1. Advanced Machine Learning & Feature Extraction
- **Text Preprocessing:** Implements exact NLP pipelines (NLTK tokenization, stop word removal, punctuation stripping) to match the model's training phase.
- **Dynamic Feature Engineering:** Extracts and analyzes embedded URLs, checks for suspicious IP-based links, and calculates urgency scores based on behavioral keywords.
- **EML Parsing:** Natively parses raw `.eml` files to cross-check `From` and `Reply-To` headers for domain mismatch spoofing.

### 2. 4-Tier SOC Threat Analysis
Instead of a simple binary classification, the API calculates an aggregated **Threat Score** (0-100%) and categorizes the email into actionable SOC tiers:
- **CRITICAL (>85%):** High-confidence attack. Generates immediate quarantine and global blocklist playbook.
- **HIGH (60-84%):** Likely phishing with strong indicators.
- **MEDIUM (35-59%):** Ambiguous patterns requiring caution banners or spam routing.
- **LOW (<35%):** Legitimate email.

### 3. Actionable SOC Playbooks & UI
- **Mitigation Playbook:** Returns dynamic, step-by-step mitigation instructions for analysts based on the threat tier.
- **Technical Insights:** Highlights extracted risk factors (URL counts, header mismatches, urgency indicators) and visually highlights suspicious keywords within the text.
- **Local History:** Saves recent analyses locally for quick reference during incident response.

### 4. Enterprise SOAR Simulation
Includes a standalone `automation_daemon.py` script that acts as an enterprise SOAR platform. It simulates:
- Monitoring an incoming mail queue.
- Sandboxing the email against the ML API.
- Automatically executing API calls to mock Firewalls and Secure Email Gateways to block extracted malicious IPs and quarantine the email without human intervention.

### 5. Backend Robustness
- **Database Logging:** Utilizes SQLite and SQLAlchemy to automatically log all queries (Threat Score, labels, word counts) for model retraining and audit trails.
- **Rate Limiting:** Secures the API against abuse using `Flask-Limiter`.

---

## Local Setup Instructions

### Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install the required Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Generate the dummy model (for demonstration) or place your own model:
   ```bash
   python train_dummy.py
   # Or place your own model at model/phishing_classifier.pkl
   ```
5. Start the Flask server:
   ```bash
   python app.py
   ```

### Running the SOAR Automation Daemon
To see the automated mitigation pipeline in action, open a separate terminal in the `backend` folder and run:
```bash
python automation_daemon.py
```

### Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the necessary Node packages:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

The application interface will be accessible at `http://localhost:5173`.

---

## Deployment Instructions

### Backend on Render
1. Push your repository to GitHub.
2. Create a new Web Service on Render and connect your repository.
3. Set the **Root Directory** to `backend`.
4. Build Command: `pip install -r requirements.txt`
5. Start Command: `gunicorn app:app`
6. Once deployed, note your Render URL.

### Frontend on Vercel
1. Create a new Project on Vercel and connect your repository.
2. Set the **Root Directory** to `frontend`.
3. Ensure the Framework Preset is set to Vite.
4. Add an Environment Variable named `VITE_API_URL` and set its value to your newly created backend Render URL (e.g., `https://your-backend.onrender.com`).
5. Deploy.

*Note: Update the backend's `.env` file or environment variables on Render to set `FRONTEND_URL` to your Vercel URL to allow CORS.*
