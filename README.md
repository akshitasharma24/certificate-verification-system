# Certificate Verification System

A complete MERN stack application for managing and verifying certificates. This system allows administrators to upload certificate data in bulk using Excel files and enables students to verify their certificates using unique certificate IDs.

## Features

### User Roles & Authentication
- Admin account with secure login
- Admin-only access to upload and manage certificates
- Password hashing using bcrypt
- Session-based authentication using JWT tokens
- Student login is NOT required; students verify certificates using certificate ID only

### Data Management
- Admin uploads bulk student data via Excel file
- Excel columns: certificateId (unique), studentName, internshipDomain, startDate, endDate
- Store data securely in MongoDB

### Certificate Generation
- Static certificate template
- Automatically populate certificate details from database
- No manual certificate creation by students

### Certificate Search & Verification
- Public page where users enter certificate ID
- Show certificate details if valid
- Show error message if invalid or not found

## Certificate Download
- Allow users to download the certificate as a printable PDF
- Uses React-based PDF generation with professional certificate UI

### Security & Data Integrity
- Hashed passwords (bcrypt)
- Protected admin routes
- Validation checks during Excel upload

## Tech Stack

- **Frontend**: React.js with Material-UI
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (JWT)
- **File Upload**: Multer for Excel files
- **PDF Generation**: jsPDF and html2canvas
- **Styling**: Material-UI components

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or cloud instance)

### Backend Setup
1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file in the backend directory with the following:
   ```
   # Database
   MONGODB_URI=mongodb://localhost:27017/certificate_db

   # JWT
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=7d

   # Server
   PORT=5000

   # Admin credentials (initial)
   ADMIN_EMAIL=admin@certificatesystem.com
   ADMIN_PASSWORD=admin123
   ```

4. Start the backend server:
   ```
   npm start
   ```
   The server will run on `http://localhost:5000`

### Frontend Setup
1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the React development server:
   ```
   npm start
   ```
   The app will run on `http://localhost:3000`

## Usage

### Admin Panel
1. Access the admin panel at `http://localhost:3000/admin/login`
2. Login with the default credentials:
   - Email: `admin@certificatesystem.com`
   - Password: `admin123`
3. Use the dashboard to:
   - Upload Excel files containing certificate data
   - View existing certificates
   - Delete certificates if needed

### Certificate Verification
1. Go to the home page at `http://localhost:3000`
2. Click on "Verify Certificate"
3. Enter the certificate ID to verify its authenticity
4. View the certificate details and download as PDF if verified

### Excel File Format
The Excel file should contain the following columns:
- `certificateId` (unique identifier)
- `studentName` (student's full name)
- `internshipDomain` (field of internship)
- `startDate` (internship start date)
- `endDate` (internship end date)

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/register` - Admin registration
- `GET /api/auth/profile` - Get admin profile (requires auth)

### Certificates
- `POST /api/certificates/upload` - Upload certificates from Excel (admin only)
- `GET /api/certificates` - Get all certificates (admin only)
- `DELETE /api/certificates/:id` - Delete a certificate (admin only)
- `GET /api/certificates/search/:id` - Search certificate by ID (public)

## Project Structure

```
Certificate Verification System/
├── backend/
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Authentication middleware
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── utils/           # Helper functions
│   ├── uploads/         # Temporary storage for Excel files
│   ├── server.js        # Main server file
│   └── .env             # Environment variables
└── frontend/
    ├── public/          # Public assets
    ├── src/
    │   ├── components/  # Reusable components
    │   ├── pages/       # Page components
    │   ├── styles/      # CSS files
    │   ├── utils/       # Utility functions
    │   ├── App.js       # Main app component
    │   └── index.js     # Entry point
    └── package.json
```

## Security Features

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Protected routes for admin functionality
- Input validation and sanitization
- File upload validation (Excel files only)

## Certificate Template

The system generates professional-looking certificates with:
- Official styling and borders
- Student name and details
- Internship information
- Issue date and certificate ID
- Signature areas
- PDF download capability