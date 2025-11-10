# Chat App Mobile

React Native (Expo) mobile application for real-time chat.

## Quick Start

```bash
# Install dependencies
npm install

# Start Expo development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## Configuration

Update `src/config/api.js` with your server URL:

**Android Emulator:**
```javascript
export const API_URL = 'http://10.0.2.2:3000';
export const SOCKET_URL = 'http://10.0.2.2:3000';
```

**iOS Simulator:**
```javascript
export const API_URL = 'http://localhost:3000';
export const SOCKET_URL = 'http://localhost:3000';
```

**Physical Device:**
```javascript
export const API_URL = 'http://YOUR_IP:3000';
export const SOCKET_URL = 'http://YOUR_IP:3000';
```

Find your IP:
- Windows: `ipconfig`
- macOS/Linux: `ifconfig`

## Project Structure

```
mobile/
├── src/
│   ├── config/
│   │   └── api.js          # API configuration
│   ├── context/
│   │   └── AuthContext.js  # Authentication context
│   ├── screens/
│   │   ├── LoginScreen.js
│   │   ├── RegisterScreen.js
│   │   ├── HomeScreen.js
│   │   └── ChatScreen.js
│   └── services/
│       ├── api.js          # HTTP client
│       └── socket.js       # Socket.IO client
├── App.js                  # Main app component
├── app.json               # Expo configuration
└── package.json
```

## Features

- JWT-based authentication
- Real-time messaging
- Typing indicators
- Online/offline status
- Message read receipts
- User list with last messages
- Modern UI with React Navigation

## Screens

### Login Screen
- Email and password input
- Navigation to register screen
- JWT token storage

### Register Screen
- Username, email, password inputs
- Password confirmation
- Validation

### Home Screen
- List of all users
- Last message preview
- Online/offline indicators
- Pull to refresh

### Chat Screen
- Real-time message list
- Message input with send button
- Typing indicators
- Read receipts (✓/✓✓)
- Online status

## Development

### Running on Device

1. Install Expo Go app on your phone
2. Make sure phone and computer are on same network
3. Update API_URL with your computer's IP
4. Scan QR code from `npm start`

### Debugging

- Shake device to open developer menu
- Enable Remote JS Debugging
- View logs in terminal or browser console

## Building for Production

**Android:**
```bash
expo build:android
```

**iOS:**
```bash
expo build:ios
```

## Troubleshooting

### Can't connect to server
- Check API_URL configuration
- Ensure server is running
- Verify network connectivity
- Check firewall settings

### Socket not connecting
- Verify SOCKET_URL matches API_URL
- Check authentication token
- Review server logs

### App crashes on startup
- Clear cache: `expo start -c`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check for missing dependencies
