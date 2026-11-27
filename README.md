# Portfolio Backend

A beginner-friendly Node.js + Express API for the personal portfolio website.

## Included
- `GET /` — confirms the backend is running.
- `GET /api/health` — health-check endpoint.
- `POST /api/contact` — validates and stores contact form messages in MongoDB.
- Environment variables for the database URL and allowed frontend origins.

## Requirements
- Node.js and npm
- MongoDB connection string (MongoDB Atlas or a local MongoDB server)

## Setup on Windows

1. Extract this ZIP file.
2. Open the extracted `portfolio-backend` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Install dependencies:

   ```powershell
   npm install express cors dotenv mongoose
   ```

5. In VS Code, make a copy of `.env.example` and name the copy `.env`.
6. Replace `your_mongodb_connection_string` with your MongoDB connection string.
7. If your frontend runs at a different local address, add that exact origin to `FRONTEND_ORIGINS` in `.env`. Separate multiple origins with commas.
8. Start the server:

   ```powershell
   npm run dev
   ```

9. Open `http://localhost:5000` in Chrome. You should see a JSON message confirming the API is running.

## Test the endpoints

Use Postman or another API client:

- Method: `GET`
- URL: `http://localhost:5000/api/health`

To submit a contact message:

- Method: `POST`
- URL: `http://localhost:5000/api/contact`
- Body type: `raw` → `JSON`

Example body:

```json
{
  "name": "Test Visitor",
  "email": "visitor@example.com",
  "subject": "Hello",
  "message": "I would like to know more about your work."
}
```

A successful request returns HTTP `201`. Invalid input returns HTTP `400`.

## Important notes
- Do not upload your `.env` file to GitHub. It is excluded by `.gitignore`.
- The backend is separate from the static GitHub Pages frontend. Later, the contact form will send requests to the deployed backend URL.
- The API does not yet include an admin dashboard, email notifications, or dynamic project/certificate management. Those can be added later if time permits.
- Do not expose private admin routes publicly; authentication and authorization must be implemented before adding them.
