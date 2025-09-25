# Team Task Management Application

A complete, production-ready React application for team task management with real-time data synchronization using Firebase.

## Features

- **Real-time Synchronization**: All data updates instantly across all connected clients using Firebase Firestore
- **Kanban Board**: Drag-and-drop task management with four status columns (To Do, In Progress, In Review, Done)
- **My Tasks View**: Personal task dashboard with filtering and search capabilities
- **Dashboard & Analytics**: Visual charts and statistics using Recharts
- **Team Workload**: Weekly calendar view showing team capacity and task distribution
- **Responsive Design**: Fully responsive UI built with Tailwind CSS
- **Authentication**: Secure user authentication with Firebase Auth

## Tech Stack

- **Frontend**: React 18+ with Hooks and Functional Components
- **Backend**: Firebase (Firestore, Authentication)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts
- **Drag & Drop**: React Beautiful DnD
- **Date Handling**: date-fns
- **Build Tool**: Vite

## Project Structure

```
src/
├── components/         # Reusable UI components
│   ├── Sidebar.jsx
│   ├── TaskCard.jsx
│   ├── TaskModal.jsx
│   └── Login.jsx
├── views/              # Main page components
│   ├── AllTasksView.jsx
│   ├── MyTasksView.jsx
│   ├── DashboardView.jsx
│   └── WorkloadView.jsx
├── contexts/           # React Context providers
│   └── AuthContext.jsx
├── hooks/              # Custom React hooks
│   └── useFirestore.js
├── firebase/           # Firebase configuration
│   └── config.js
├── App.jsx             # Root component
├── main.jsx            # Application entry point
└── index.css           # Global styles
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication and Firestore Database
3. Copy your Firebase configuration
4. Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

5. Fill in your Firebase configuration in the `.env` file:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Firestore Security Rules

Set up the following security rules in your Firestore database:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Tasks are readable by all authenticated users
    // Tasks can be created/updated by authenticated users
    match /tasks/{taskId} {
      allow read, create, update: if request.auth != null;
      allow delete: if request.auth != null && 
        (resource.data.creatorId == request.auth.uid || 
         resource.data.assigneeId == request.auth.uid);
    }
  }
}
```

### 4. Authentication Setup

Enable the following sign-in methods in Firebase Authentication:
- Email/Password
- Google (optional)

### 5. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Data Model

### Users Collection
```javascript
{
  uid: string,           // Firebase Auth UID
  displayName: string,   // User's display name
  email: string,         // User's email
  avatarUrl: string      // Profile picture URL
}
```

### Tasks Collection
```javascript
{
  title: string,         // Task title
  description: string,   // Task description
  assigneeId: string,    // Assigned user ID
  priority: string,      // 'Low', 'Medium', 'High', 'Urgent'
  deadline: timestamp,   // Task deadline
  estimate: number,      // Estimated hours
  timeSpent: number,     // Actual hours spent
  status: string,        // 'To Do', 'In Progress', 'In Review', 'Done'
  storyId: string,       // Associated story ID
  creatorId: string,     // Creator user ID
  createdAt: timestamp   // Creation timestamp
}
```

## Usage

### Creating Tasks
1. Navigate to "All Tasks" view
2. Click "Create Task" button
3. Fill in task details and save

### Managing Tasks
- **Drag & Drop**: Drag tasks between status columns in the Kanban board
- **Edit**: Click on any task card to edit its details
- **Filter**: Use the search and filter options in "My Tasks" view

### Viewing Analytics
- Navigate to "Dashboard" to see team-wide statistics and charts
- Use the user filter to view individual team member performance

### Team Workload
- Navigate to "Team Workload" to see weekly task distribution
- View estimated hours per day for each team member

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.