# Frontend Setup Instructions

## Installation

1. Navigate to frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Setup environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the development server:
```bash
npm start
```

Application will be available at `http://localhost:3000`

## Features Implemented

### Authentication
- Admin & User Registration
- User Login with JWT
- Protected Routes
- Role-based access control

### Admin Dashboard
- View all groups
- Create new groups
- Send broadcast messages
- Send selective messages (placeholder)
- Group management

### User Dashboard
- View received messages
- Real-time notifications
- Message history

## Project Structure

```
frontend/
├── public/           # Static files
├── src/
│   ├── components/   # Reusable components
│   ├── pages/        # Page components
│   │   ├── admin/    # Admin pages
│   │   ├── user/     # User pages
│   │   └── auth/     # Auth pages
│   ├── services/     # API services
│   ├── store/        # Zustand store
│   ├── theme/        # Material-UI theme
│   ├── utils/        # Utility functions
│   ├── layouts/      # Layout components
│   ├── App.js        # Main App component
│   └── index.js      # Entry point
├── package.json
├── .env.example
└── .gitignore
```

## Technologies Used

- **React 18** - UI Framework
- **Material-UI (MUI)** - Premium UI Components
- **React Router** - Routing
- **Axios** - HTTP Client
- **Zustand** - State Management
- **Formik & Yup** - Form Management & Validation
- **Socket.io-client** - Real-time Communication
- **React-Toastify** - Notifications
- **Date-fns** - Date Formatting

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
