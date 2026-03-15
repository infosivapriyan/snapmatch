# QR-Based Smart Image Delivery System

## 🚀 How to Run

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- MongoDB (running locally on port 27017)

### Quick Start (Windows)
Double-click `start-all.bat` to launch all services at once.

### Manual Start

**1. Python Face Recognition Service**
```bash
cd python-service
pip install -r requirements.txt
python main.py
# Runs at http://localhost:8000
```

**2. Node.js Backend**
```bash
cd backend
npm install
npm run dev
# Runs at http://localhost:5000
```

**3. React Frontend**
```bash
cd "AI Event Photo Delivery UI"
npm install
npm run dev
# Runs at http://localhost:5173
```

## 🔐 Default Login Credentials

**Super Admin**
- URL: http://localhost:5173/
- Email: `admin@photoevent.ai`
- Password: `Admin@123`

**Photographer** (create via Admin Panel first)
- URL: http://localhost:5173/photographer

**Guest / Event Page**
- URL: http://localhost:5173/event/:eventId

## 📁 Project Structure

```
Camera/
├── start-all.bat              ← Run everything
├── README.md
├── backend/                   ← Node.js Express API
│   ├── server.js
│   ├── .env
│   ├── models/
│   │   ├── Admin.js
│   │   ├── Photographer.js
│   │   ├── Event.js
│   │   ├── Photo.js
│   │   └── GuestRequest.js
│   ├── routes/
│   │   ├── admin.js
│   │   ├── photographer.js
│   │   ├── events.js
│   │   └── photos.js
│   ├── middleware/auth.js
│   └── uploads/               ← Auto-created on first run
├── python-service/            ← FastAPI AI Service
│   ├── main.py
│   ├── requirements.txt
│   └── .env
└── AI Event Photo Delivery UI/ ← React Frontend
    ├── src/lib/api.ts
    ├── src/lib/auth.ts
    └── src/app/...
```

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/admin/login | Admin login |
| POST | /api/photographer/login | Photographer login |
| GET | /api/admin/dashboard/stats | Admin stats |
| GET | /api/admin/photographers | Photographer list |
| POST | /api/admin/photographers | Create photographer |
| GET | /api/photographer/events | Photographer's events |
| POST | /api/events | Create event + QR code |
| POST | /api/events/:id/photos | Upload photos (AI indexed) |
| GET | /api/events/:eventId | Guest: load event page |
| POST | /api/events/:eventId/search | Guest: face search |
| POST | /api/events/:eventId/notify | WhatsApp notify register |
| GET | /api/photos/:photoId/download | Download photo |

## 🤖 WhatsApp Integration
Edit `backend/.env` and set:
```
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
```
Without token, notifications are logged to console (mock mode).
