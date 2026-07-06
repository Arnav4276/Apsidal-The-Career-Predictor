from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)
CORS(app) # Allows the frontend to talk to the backend

@app.route('/predict', methods=['POST'])
def predict_career():
    try:
        # 1. Receive skills from the website
        data = request.get_json()
        user_skills_list = data.get('skills', [])
        
        if not user_skills_list or len(user_skills_list) < 1:
            return jsonify({"status": "error", "message": "Please select at least one skill."})

        # 2. Ingestion: Load dataset
        df = pd.read_csv('../dataset/raw_skills.csv')
        
        # 3. Add user profile to the bottom of the data
        user_profile_string = ", ".join(user_skills_list)
        all_data = list(df['Required_Skills'])
        all_data.append(user_profile_string)

        # 4. TF-IDF & Cosine Similarity Math
        vectorizer = TfidfVectorizer()
        tfidf_matrix = vectorizer.fit_transform(all_data)

        user_vector = tfidf_matrix[-1]
        job_vectors = tfidf_matrix[:-1]
        
        similarity_scores = cosine_similarity(user_vector, job_vectors)[0]
        df['Match_Score'] = similarity_scores

        # 5. Sorting and Filtering (Top 3)
        df_sorted = df.sort_values(by='Match_Score', ascending=False)
        top_3 = df_sorted.head(3)

        # 6. Package the results to send back to the website
        recommendations = []
        user_skills_lower = [s.lower() for s in user_skills_list]
        for index, row in top_3.iterrows():
            job_reqs = [s.strip() for s in row['Required_Skills'].split(',')]
            matched = [s for s in job_reqs if s.lower() in user_skills_lower]
            recommendations.append({
                "job_title": row['Job_Role'],
                "match_percentage": round(row['Match_Score'] * 100, 1),
                "required_skills": row['Required_Skills'],
                "matched_skills": matched
            })

        return jsonify({"status": "success", "data": recommendations})

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)})

if __name__ == '__main__':
    print("🚀 Matchmaker API is running on http://127.0.0.1:5000")
    app.run(debug=True, port=5000)