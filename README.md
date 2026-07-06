# 🚀 CareerPath AI: The Intelligent Career Predictor

<div align="center">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white" alt="Flask">
  <img src="https://img.shields.io/badge/scikit_learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white" alt="scikit-learn">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
</div>

---

## 🌟 Overview

**CareerPath AI** is an advanced, machine-learning-powered web application designed to help individuals discover their optimal career trajectories. By analyzing a user's technical skill set, the platform leverages Natural Language Processing (NLP) techniques to match their profile against industry standards, predicting the top job roles that align with their expertise.

Stop guessing your next career move. Let algorithms find your perfect fit.

## ✨ Features

- **Interactive Skill Selection**: A dynamic, searchable UI featuring over 100+ technical skills across various domains (Data Science, Web Development, Cloud, Security, etc.).
- **Smart AI Engine**: Uses **TF-IDF (Term Frequency-Inverse Document Frequency)** and **Cosine Similarity** to mathematically compute the best career matches based on real-world job requirements.
- **Real-Time Predictions**: Communicates seamlessly via a RESTful API to provide instant, percentage-based career match results.
- **Visual Insights**: Displays top job recommendations with animated progress bars indicating the exact match percentage, along with a breakdown of matched and missing skills.
- **Responsive & Modern UI**: Built with a sleek, premium design system featuring glassmorphism elements, micro-animations, and dynamic visual feedback.

---

## 🛠️ Tech Stack

### Frontend (Client-Side)

- **HTML5 & CSS3**: For structural layout and modern, responsive styling.
- **Vanilla JavaScript**: Handles state management (selected skills), DOM manipulation, dynamic rendering, and asynchronous API communication.

### Backend (Server-Side)

- **Python**: Core programming language.
- **Flask**: Lightweight web framework to build the REST API.
- **Pandas**: For robust data manipulation and ingestion of the skills dataset.
- **Scikit-Learn**: For extracting TF-IDF features and calculating Cosine Similarity matrices.
- **Flask-CORS**: To securely handle Cross-Origin Resource Sharing between the frontend UI and backend server.

---

## ⚙️ Architecture & Workflow

1. **User Input**: The user selects their current skills using the frontend interface.
2. **API Request**: A JSON payload containing the selected skills is sent via a `POST` request to the Flask backend (`/predict`).
3. **Data Ingestion**: The backend loads the `raw_skills.csv` dataset, appending the user's skills as a new entry.
4. **Vectorization**: The `TfidfVectorizer` converts the text data (skills) into numerical vectors.
5. **Similarity Calculation**: `cosine_similarity` compares the user's vector against all existing job profile vectors.
6. **Response Generation**: The top 3 matching roles are filtered, sorted, and returned to the frontend.
7. **UI Rendering**: The frontend dynamically renders the results, showcasing job titles, match percentages, and specific matched skills.

---

## 🚀 Getting Started

Follow these steps to set up the project locally on your machine.

### Prerequisites

Ensure you have [Python](https://www.python.org/downloads/) installed on your system.

### Installation

1. **Clone the Repository**

   ```bash
   git clone https://github.com/your-username/Decode-Labs-Career-Predictor.git
   cd Decode-Labs-Career-Predictor
   ```

2. **Set up the Backend**

   Navigate to the project root and install the required Python dependencies:

   ```bash
   pip install -r requirements.txt
   ```

3. **Run the Flask API**

   Navigate to the backend directory and start the server:

   ```bash
   cd backend
   python app.py
   ```

   *The server will start running at `http://127.0.0.1:5000`.*

4. **Launch the Frontend**
   Open the `frontend/index.html` file directly in your preferred web browser.
   *(Alternatively, you can serve it using Live Server in VS Code or a simple HTTP server).*

---

## 📁 Directory Structure

```text
Decode-Labs-Career-Predictor/
├── backend/
│   └── app.py              # Flask server and ML prediction logic
├── dataset/
│   └── raw_skills.csv      # Job roles and required skills data
├── frontend/
│   ├── index.html          # Main user interface
│   └── style.css           # Styling and animations
├── README.md               # Project documentation
└── requirements.txt        # Python dependencies
```

---

## 🧠 Future Enhancements

- **User Authentication**: Allow users to save their profiles and track skill progression over time.
- **Expanded Dataset**: Integrate with live job board APIs (e.g., LinkedIn, Indeed) for real-time market data.
- **Skill Gap Analysis**: Provide actionable learning paths and course recommendations for missing skills.

---

<div align="center">
  <p>Built with ❤️ for Career Prediction.</p>
</div>
