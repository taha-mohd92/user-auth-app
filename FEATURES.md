# Features

## Authentication

- User signup with name, email, and password
- User login with email and password validation
- Session persistence across app restarts
- Logout functionality with confirmation

## Form Validation

- Real-time email format validation
- Password length requirements (minimum 6 characters)
- Password confirmation matching
- Character count indicators
- Clear error messages

## UI Components

### Login Screen
- Email and password inputs
- Toggle password visibility
- Form validation feedback
- Navigation to signup

### Signup Screen
- Name, email, password, and confirm password fields
- Password strength indicator
- Real-time validation
- Navigation to login after successful signup

### Home Screen
- Dynamic greeting based on time of day
- User avatar with initials
- Profile information display
- Quick action buttons
- Animated sidebar menu
- Logout option

## Technical Implementation

### State Management
- React Context API for authentication state
- Local component state for UI interactions
- AsyncStorage for data persistence

### Navigation
- Conditional rendering based on auth state
- Stack navigation between screens
- Auto-redirect after login/logout

### Performance Optimizations
- useCallback for event handlers
- useMemo for computed values
- React.memo for component optimization
- Refs for animation values

### Animations
- Smooth transitions using Animated API
- 60fps performance with native driver
- Sidebar slide-in/out animation
- Button press feedback
- Loading indicators

## Data Flow

1. User enters credentials
2. Form validates input
3. If valid, stores user data in AsyncStorage
4. Updates AuthContext with user session
5. Navigation redirects to appropriate screen
6. Session loads automatically on app restart
