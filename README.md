# Real-Time Chat Application

A full-stack real-time 1:1 chat application built with React Native (Expo) and Node.js (Express + Socket.IO).

## 📚 Quick Links

- **[Setup Guide](SETUP_GUIDE.md)** - Complete installation and configuration instructions
- **[GitHub Push Checklist](GITHUB_PUSH_CHECKLIST.md)** - Pre-push security checklist
- **[Troubleshooting](TROUBLESHOOTING.md)** - Common issues and solutions

## Features

- ✅ JWT-based authentication (Register/Login)
- ✅ Real-time messaging with Socket.IO
- ✅ User list with last message preview
- ✅ Online/Offline status indicators
- ✅ Typing indicators
- ✅ Message delivery and read receipts (✓/✓✓)
- ✅ Persistent message storage in MongoDB
- ✅ Modern, responsive UI

## Tech Stack

### Backend
- Node.js + Express
- Socket.IO for real-time communication
- MongoDB with Mongoose ODM
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React Native (Expo)
- React Navigation
- Socket.IO Client
- Axios for HTTP requests
- AsyncStorage for local data

## Project Structure

```
Vedaz/
├── server/              # Backend Node.js application
│   ├── src/
│   │   ├── config/      # Database configuration
│   │   ├── controllers/ # Request handlers
│   │   ├── middleware/  # Auth middleware
│   │   ├── models/      # Mongoose models
│   │   ├── routes/      # API routes
│   │   ├── socket/      # Socket.IO handlers
│   │   └── index.js     # Entry point
│   ├── package.json
│   └── .env.example
│
└── mobile/              # React Native application
    ├── src/
    │   ├── config/      # API configuration
    │   ├── context/     # React Context (Auth)
    │   ├── screens/     # App screens
    │   └── services/    # API & Socket services
    ├── App.js
    ├── package.json
    └── app.json
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- For mobile: Android Studio / Xcode or Expo Go app

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=your_secure_random_secret_key_here
NODE_ENV=development
```

5. Start MongoDB (if running locally):
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

6. Start the server:
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:3000`

### Frontend Setup

1. Navigate to the mobile directory:
```bash
cd mobile
```

2. Install dependencies:
```bash
npm install
```

3. Update API configuration in `src/config/api.js`:

**For Android Emulator:**
```javascript
export const API_URL = 'http://10.0.2.2:3000';
export const SOCKET_URL = 'http://10.0.2.2:3000';
```

**For iOS Simulator:**
```javascript
export const API_URL = 'http://localhost:3000';
export const SOCKET_URL = 'http://localhost:3000';
```

**For Physical Device:**
```javascript
// Replace with your computer's IP address
export const API_URL = 'http://192.168.1.100:3000';
export const SOCKET_URL = 'http://192.168.1.100:3000';
```

To find your IP:
- Windows: `ipconfig`
- macOS/Linux: `ifconfig` or `ip addr`

4. Start the Expo development server:
```bash
npm start
```

5. Run on your device:
- **Android Emulator:** Press `a`
- **iOS Simulator:** Press `i`
- **Physical Device:** Scan QR code with Expo Go app

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
  ```json
  {
    "username": "john",
    "email": "john@example.com",
    "password": "password123"
  }
  ```

- `POST /auth/login` - Login user
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```

### Users
- `GET /users` - Get all users (requires auth)
- `GET /users/:id` - Get user by ID (requires auth)

### Messages
- `GET /conversations/:id/messages` - Get conversation messages (requires auth)
- `POST /messages/read` - Mark messages as read (requires auth)

## Socket.IO Events

### Client → Server
- `message:send` - Send a new message
  ```javascript
  { receiverId: string, content: string }
  ```
- `typing:start` - User started typing
  ```javascript
  { receiverId: string }
  ```
- `typing:stop` - User stopped typing
  ```javascript
  { receiverId: string }
  ```
- `message:read` - Mark message as read
  ```javascript
  { messageId: string, senderId: string }
  ```

### Server → Client
- `message:new` - Receive new message
- `message:sent` - Message sent confirmation
- `typing:start` - Other user started typing
- `typing:stop` - Other user stopped typing
- `user:status` - User online/offline status update
- `message:read` - Message read confirmation

## Sample Users

After starting the server, you can register test users through the mobile app or use these credentials if you seed the database:

**User 1:**
- Email: alice@example.com
- Password: password123

**User 2:**
- Email: bob@example.com
- Password: password123

## Testing the Application

1. **Start the backend server** (must be running first)
2. **Start the mobile app**
3. **Register two users** using different devices/emulators
4. **Login with both users**
5. **Start a conversation** from one user's device
6. **Send messages** and observe real-time updates
7. **Test features:**
   - Online/offline status
   - Typing indicators
   - Message delivery ticks
   - Read receipts

## Troubleshooting

### Connection Issues

**Problem:** Mobile app can't connect to server

**Solutions:**
- Ensure server is running on `http://localhost:3000`
- Check firewall settings
- Verify API_URL in `mobile/src/config/api.js`
- For physical devices, use your computer's IP address
- Ensure both devices are on the same network

### MongoDB Connection

**Problem:** Server can't connect to MongoDB

**Solutions:**
- Ensure MongoDB is running
- Check MONGODB_URI in `.env`
- For MongoDB Atlas, whitelist your IP address

### Socket Connection

**Problem:** Real-time features not working

**Solutions:**
- Check browser/app console for socket errors
- Verify SOCKET_URL matches your server
- Ensure JWT token is valid
- Check server logs for connection attempts

## Development Notes

- The app uses JWT tokens stored in AsyncStorage
- Socket connections are authenticated using JWT
- Messages are stored with conversation IDs (sorted user IDs)
- Online status is tracked via socket connections
- Typing indicators have a 2-second timeout

## Production Deployment

### Backend
1. Set `NODE_ENV=production` in `.env`
2. Use a production MongoDB instance (MongoDB Atlas)
3. Set a strong `JWT_SECRET`
4. Deploy to services like Heroku, Railway, or DigitalOcean
5. Enable HTTPS

### Frontend
1. Update API URLs to production endpoints
2. Build the app: `expo build:android` or `expo build:ios`
3. Submit to Google Play Store / Apple App Store

## License

MIT

## Author

Built for the Chat App Assignment - Deadline: 10th November 2025
