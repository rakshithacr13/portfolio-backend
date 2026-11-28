# Portfolio Backend — REST API

A backend application developed using **Node.js, Express.js, and MongoDB** to manage contact form submissions for my personal portfolio website.

## 🌐 Live API

**Backend URL:**  
https://portfolio-backend-65hb.onrender.com

**Health Check:**  
https://portfolio-backend-65hb.onrender.com/api/health

## ✨ Features

- RESTful API development using Express.js
- Contact form data validation
- MongoDB Atlas database integration
- Complete CRUD operations:
  - Create contact messages
  - Retrieve all contact messages
  - Retrieve an individual contact message
  - Update contact messages
  - Delete contact messages
- Admin API key authentication for protected routes
- Email notifications using Resend
- CORS configuration for frontend integration
- Environment variable configuration
- Cloud deployment using Render

## 🛠️ Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JavaScript
- Nodemailer (initial email integration)
- Resend
- Postman
- Git and GitHub
- Render

## 📌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend status |
| GET | `/api/health` | Health check |
| POST | `/api/contact` | Create contact message |
| GET | `/api/contact` | Retrieve all contacts |
| GET | `/api/contact/:id` | Retrieve one contact |
| PUT | `/api/contact/:id` | Update contact |
| DELETE | `/api/contact/:id` | Delete contact |

**Authentication:** Protected contact-management routes require the `x-admin-key` header.

## 🚀 Run Locally

### Requirements

- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Postman (for API testing)

### Installation

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Open the terminal.
4. Install dependencies:

```bash
npm install
```

5. Create a `.env` file using `.env.example` as a template.
6. Configure the required environment variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
FRONTEND_ORIGINS=http://localhost:5500,http://127.0.0.1:5500
ADMIN_API_KEY=your_private_admin_key
RESEND_API_KEY=your_resend_api_key
EMAIL_TO=your_notification_email
```

7. Start the development server:

```bash
npm run dev
```

8. Open:

`http://localhost:5000`

## 🧪 API Testing

The API was tested using Postman.

The following operations were successfully verified on the deployed backend:

- Create — HTTP 201 Created
- Read all — HTTP 200 OK
- Read one — HTTP 200 OK
- Update — HTTP 200 OK
- Delete — HTTP 200 OK

Protected endpoints were tested using the `x-admin-key` request header.

## 📧 Email Notifications

The backend uses Resend to send email notifications when a visitor submits the portfolio contact form.

The email integration was successfully tested with the deployed backend.

## ☁️ Deployment

The backend is deployed using Render.

**Live URL:**  
https://portfolio-backend-65hb.onrender.com

## 🔐 Security Notes

- Never upload `.env` to GitHub.
- Keep database credentials, admin API keys, and Resend API keys private.
- Protected API routes require admin authentication.
- Configure allowed frontend origins using environment variables.

## 👩‍💻 Developer

**Rakshitha C R**

- GitHub: https://github.com/rakshithacr13
- LinkedIn: https://www.linkedin.com/in/rakshitha-c-r-27858b335
- Email: rakshithacr8088@gmail.com

---

*This project demonstrates backend development, database integration, REST API design, authentication, email integration, and cloud deployment.*
