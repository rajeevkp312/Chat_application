# Chat App Backend

Node.js + Express + Socket.IO + MongoDB backend for real-time chat application.

## Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm run dev

# Start production server
npm start
```

## Environment Variables

Create a `.env` file:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

## API Documentation

### Authentication

**Register User**
```http
POST /auth/register
Content-Type: application/json

{
  "username": "john",
  "email": "john@example.com",
  "password": "password123"
}
```

**Login User**
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Users (Authenticated)

**Get All Users**
```http
GET /users
Authorization: Bearer <token>
```

**Get User by ID**
```http
GET /users/:id
Authorization: Bearer <token>
```

### Messages (Authenticated)

**Get Conversation Messages**
```http
GET /conversations/:userId/messages
Authorization: Bearer <token>
```

**Mark Messages as Read**
```http
POST /messages/read
Authorization: Bearer <token>
Content-Type: application/json

{
  "senderId": "userId"
}
```

## Socket.IO Events

### Client Events
- `message:send` - Send message
- `typing:start` - Start typing
- `typing:stop` - Stop typing
- `message:read` - Mark as read

### Server Events
- `message:new` - New message received
- `message:sent` - Message sent confirmation
- `typing:start` - User typing
- `typing:stop` - User stopped typing
- `user:status` - Online/offline status
- `message:read` - Message read receipt

## Database Schema

### User
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  isOnline: Boolean,
  lastSeen: Date,
  socketId: String
}
```

### Message
```javascript
{
  conversationId: String,
  sender: ObjectId,
  receiver: ObjectId,
  content: String,
  status: 'sent' | 'delivered' | 'read',
  readAt: Date,
  createdAt: Date
}
```

## Testing with cURL

**Register:**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","email":"alice@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"password123"}'
```

**Get Users:**
```bash
curl http://localhost:3000/users \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```
