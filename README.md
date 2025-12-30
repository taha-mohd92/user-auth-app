# User Authentication App

A React Native authentication app built with Expo that implements a complete user login/signup flow with session persistence.

## Features

- User registration and login
- Form validation (email format, password length, matching passwords)
- Session persistence using AsyncStorage
- Protected routes based on authentication state
- Password visibility toggle
- User profile dashboard
- Responsive design with animations

## Tech Stack

- React Native with Expo SDK 51
- React Navigation for routing
- AsyncStorage for data persistence
- React Context API for state management
- Jest & React Native Testing Library

## Project Structure

```
src/
├── context/
│   └── AuthContext.js          # Authentication state management
├── navigation/
│   └── AppNavigator.js         # App navigation setup
└── screens/
    ├── LoginScreen.js          # Login form
    ├── SignupScreen.js         # Registration form
    └── HomeScreen.js           # User dashboard
```

## Getting Started

### Prerequisites

- Node.js 14+
- npm or yarn
- Expo CLI

### Installation

```bash
npm install
```

### Running the App

```bash
npm start
```

Then:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on your phone

## Testing

Run the test suite:

```bash
npm test
```

Run with coverage:

```bash
npm run test:coverage
```

## Usage

### Creating an Account

1. Tap "Sign Up" on the login screen
2. Enter your name, email, and password
3. Passwords must be at least 6 characters
4. Confirm your password

### Logging In

1. Enter your registered email and password
2. Tap "Login"
3. Your session will be saved automatically

### Profile

The home screen displays:
- User greeting based on time of day
- User initials avatar
- Profile information (name, email, user ID)
- Quick action buttons
- Sidebar menu with additional options

## Implementation Details

### Authentication Flow

Authentication is managed through React Context (`AuthContext.js`). User credentials are stored locally in AsyncStorage. In a production app, this would be replaced with actual API calls to a backend server.

### Form Validation

Forms validate on blur and then provide real-time feedback as the user types. This prevents annoying errors while typing but still gives immediate feedback once a field has been touched.

### Session Persistence

User sessions are automatically saved to AsyncStorage on successful login and restored when the app launches, so users don't need to log in every time.
