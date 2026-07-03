# SDN302 — Assignment 4: Full-stack Quiz Application

Node.js/Express + MongoDB backend, React + Redux frontend. JWT auth (Admin vs ordinary user), CRUD quizzes/questions, quiz-taking flow.

```
assignment4-fullstack/
├── backend/     ← Express API (port 5000)
├── frontend/    ← React + Redux (port 3001)
└── render.yaml  ← Render deploy blueprint
```

---

## 1. Chạy ở local

### Backend
```bash
cd backend
npm install
node app.js
# → http://localhost:5000
```

`.env` (đã có sẵn trong thư mục `backend/`):
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/QuizAppA4
JWT_SECRET=sdn302_assignment4_super_secret_key_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:3001
```

> Cần MongoDB chạy local (`mongod`) hoặc đổi `MONGO_URI` sang MongoDB Atlas.

### Frontend
```bash
cd frontend
npm install
npm start
# → http://localhost:3001
```

`.env` (đã có sẵn trong thư mục `frontend/`):
```
PORT=3001
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 2. Test nhanh: tạo tài khoản Admin & User

Trên trình duyệt `http://localhost:3001/register`:
- Đăng ký 1 tài khoản **tick "Register as Admin"** → vào `/admin`
- Đăng ký 1 tài khoản **không tick** → vào `/dashboard`

Admin: vào **Manage Questions** tạo vài câu hỏi → vào **Manage Quizzes** tạo quiz và chọn các câu hỏi đó.

User thường: vào **Quiz** → làm bài → xem điểm.

---

## 3. Deploy lên Render (miễn phí)

### Cách A — Dùng `render.yaml` (Blueprint, nhanh nhất)

1. Push toàn bộ project lên 1 repo GitHub
2. Vào [render.com](https://render.com) → **New** → **Blueprint**
3. Chọn repo → Render tự đọc `render.yaml` và tạo sẵn 2 service: `quiz-app-backend` (Web Service) và `quiz-app-frontend` (Static Site)
4. Vào service **quiz-app-backend** → tab **Environment** → điền:
   - `MONGO_URI`: connection string MongoDB Atlas (xem bước 4 bên dưới)
   - `CLIENT_ORIGIN`: để tạm `*`, sửa lại sau khi có URL frontend
5. Deploy xong, copy URL backend (vd: `https://quiz-app-backend.onrender.com`)
6. Vào service **quiz-app-frontend** → **Environment** → điền:
   - `REACT_APP_API_URL`: `https://quiz-app-backend.onrender.com/api`
7. Trigger **Manual Deploy** lại cho frontend để build với env mới
8. Quay lại backend, sửa `CLIENT_ORIGIN` = URL frontend thật, deploy lại

### Cách B — Tạo thủ công 2 Web Service riêng

**Backend:**
- New → Web Service → connect repo
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Thêm Environment Variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_ORIGIN`

**Frontend:**
- New → Static Site → connect repo
- Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `build`
- Thêm Environment Variable: `REACT_APP_API_URL=<backend-url>/api`
- Thêm Redirect/Rewrite rule: `/*` → `/index.html` (để React Router hoạt động khi reload trang)

### Cách C — Deploy 1 service duy nhất (đơn giản nhất, khuyến nghị nếu chỉ cần demo nhanh)

Backend (`app.js`) đã có sẵn logic tự serve React build khi `NODE_ENV=production`, nên chỉ cần 1 Web Service:

1. New → Web Service → connect repo
2. Root Directory: để **trống** (dùng root của repo)
3. Build Command:
   ```
   cd frontend && npm install && npm run build && cd ../backend && npm install
   ```
4. Start Command:
   ```
   cd backend && npm start
   ```
5. Environment Variables (chỉ cần khai báo ở backend):
   - `NODE_ENV=production`
   - `MONGO_URI=<your atlas uri>`
   - `JWT_SECRET=<random string>`
   - `JWT_EXPIRES_IN=7d`
6. Trước khi build frontend, đặt `frontend/.env` build-time với:
   ```
   REACT_APP_API_URL=/api
   ```
   (vì giờ frontend và backend chung 1 domain, gọi API bằng relative path là đủ — không cần CORS)
7. Deploy — chỉ có 1 URL duy nhất, vừa serve API vừa serve giao diện React.

### 4. Lấy MongoDB Atlas connection string (miễn phí)

1. Tạo tài khoản tại [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
2. Tạo Free Cluster (M0)
3. Database Access → tạo user/password
4. Network Access → Add IP → `0.0.0.0/0` (cho phép Render kết nối)
5. Connect → Drivers → copy connection string, dạng:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/QuizAppA4?retryWrites=true&w=majority
   ```
6. Paste vào `MONGO_URI` trên Render

---

## 4. Cấu trúc API

| Method | Endpoint | Quyền |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Logged-in user |
| GET | `/api/quizzes`, `/api/quizzes/:id` | Public |
| POST/PUT/DELETE | `/api/quizzes`, `/api/quizzes/:id` | Admin only |
| GET | `/api/questions`, `/api/questions/:id` | Public |
| POST | `/api/questions` | Logged-in user (trở thành author) |
| PUT/DELETE | `/api/questions/:id` | Chỉ author |
| GET | `/api/users` | Admin only |

## 5. Kiến trúc Redux

```
src/redux/
├── store.js              ← configureStore gộp 3 slice
└── slices/
    ├── authSlice.js       ← login, register, logout, user state
    ├── quizSlice.js       ← fetchQuizzes, fetchQuizById, createQuiz, deleteQuiz
    └── questionSlice.js   ← fetchQuestions, createQuestion, updateQuestion, deleteQuestion
```

Mỗi slice dùng `createAsyncThunk` để gọi API (qua `src/api/axiosClient.js`, tự đính kèm JWT token vào header) và `createSlice` để quản lý state (`list`, `status`, `error`).
