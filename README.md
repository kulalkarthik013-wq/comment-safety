# SafeComment - AI Powered Comment Moderation System

An AI-powered comment moderation system built with **FastAPI**, **React**, **SQLite**, and **Hugging Face Transformers**. It automatically detects abusive language, spam, duplicate comments, and negative sentiment while providing a modern admin dashboard.

---

## Features

- AI-powered sentiment analysis
- English bad word detection
- Kannada bad word detection
- Romanized Kannada & Tulu bad word detection
- Spam detection
- Duplicate comment detection (same user only)
- Admin dashboard
- Search comments
- Delete comments
- Live moderation statistics
- SQLite database
- FastAPI REST API
- React frontend

---

## Tech Stack

### Frontend

- React
- Axios
- CSS

### Backend

- FastAPI
- SQLAlchemy
- SQLite
- Uvicorn

### AI

- Hugging Face Transformers
- PyTorch

---

## Project Structure

```
SafeComment/
│
├── backend/
│   ├── main.py
│   ├── moderation.py
│   ├── sentiment.py
│   ├── bad_words.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── comments.db
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/kulalkarthik013-wq,/SafeComment.git
cd SafeComment
```

---

## Backend Setup

Create Virtual Environment

```bash
python -m venv venv
```

Activate Environment

### Windows

```bash
venv\Scripts\activate
```

### Linux / macOS

```bash
source venv/bin/activate
```

Install Dependencies

```bash
pip install -r requirements.txt
```

or install manually

```bash
pip install fastapi
pip install uvicorn
pip install sqlalchemy
pip install transformers
pip install torch
pip install accelerate
pip install python-multipart
pip install pydantic
```

---

## Run Backend

Recommended

```bash
uvicorn main:app --reload
```

or

```bash
python main.py
```

Backend URL

```
http://127.0.0.1:8000
```

Swagger API

```
http://127.0.0.1:8000/docs
```

---

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend URL

```
http://localhost:5173
```

---

## API Endpoints

### Health Check

```
GET /health
```

### Check Comment

```
POST /comments/check
```

### Add Comment

```
POST /comments
```

### Approved Comments

```
GET /comments
```

### All Comments

```
GET /comments/all
```

### Search Comments

```
GET /comments/search?query=keyword
```

### Dashboard Statistics

```
GET /comments/stats
```

### Delete Comment

```
DELETE /comments/{id}
```

---

## Database

SQLite database file

```
comments.db
```

Stores

- Username
- Comment
- Moderation Score
- Category
- Status
- Reason
- Created Time

---

## Moderation Flow

```
User submits comment
        │
        ▼
Normalize Text
        │
        ▼
Bad Word Detection
        │
        ▼
Spam Detection
        │
        ▼
AI Sentiment Analysis
        │
        ▼
Duplicate Detection
        │
        ▼
Final Decision
        │
 ┌──────┴───────┐
 │              │
Approved     Blocked
```

---

## Supported Detection

✅ English abusive words

✅ Kannada abusive words

✅ Romanized Kannada words

✅ Romanized Tulu words

✅ Spam links

✅ Promotional comments

✅ Duplicate comments

✅ Negative AI sentiment

---

## Admin Dashboard

- Total Comments
- Approved Comments
- Blocked Comments
- Spam Comments
- Abusive Comments
- Search Comments
- Delete Comments
- Moderation History
- Refresh Dashboard

---

## Future Improvements

- JWT Authentication
- User Login
- Role-Based Access
- Email Notifications
- Toxicity Detection
- Image Moderation
- Voice Moderation
- PostgreSQL Support
- Docker Deployment
- Cloud Deployment

---

## License

This project is licensed under the MIT License.

---

## Author

**Karthik s Kulal**

GitHub: https://github.com/kulalkarthik013-wq,

---

⭐ If you like this project, don't forget to **Star** the repository!
