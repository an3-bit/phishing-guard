import os
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

def main():
    # Sample data
    texts = [
        "Your account has been suspended. Please click here to verify your identity.",
        "Update your banking details immediately or your funds will be frozen.",
        "You have won a lottery! Send your bank account info to claim.",
        "Meeting at 10 AM tomorrow to discuss the new project timeline.",
        "Hey, are we still on for lunch?",
        "Please find the attached invoice for the services rendered last month.",
        "Verify your account now",
        "Hello team, please review the document"
    ]
    # 1 for PHISHING, 0 for SAFE
    labels = [1, 1, 1, 0, 0, 0, 1, 0]
    
    # Create pipeline
    model = Pipeline([
        ('vectorizer', TfidfVectorizer()),
        ('classifier', MultinomialNB())
    ])
    
    # Train
    model.fit(texts, labels)
    
    # Save
    model_dir = os.path.join(os.path.dirname(__file__), 'model')
    os.makedirs(model_dir, exist_ok=True)
    model_path = os.path.join(model_dir, 'phishing_classifier.pkl')
    
    joblib.dump(model, model_path)
    print(f"Dummy model saved to {model_path}")

if __name__ == "__main__":
    main()
