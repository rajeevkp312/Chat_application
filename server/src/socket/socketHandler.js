const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');

// Store active users and their typing status
const activeUsers = new Map();
const typingUsers = new Map();

const socketHandler = (io) => {
  // Socket authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.username = user.username;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`✅ User connected: ${socket.username} (${socket.userId})`);

    // Update user online status
    try {
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: true,
        socketId: socket.id,
        lastSeen: new Date()
      });

      // Store active user
      activeUsers.set(socket.userId, socket.id);

      // Notify all users about online status
      io.emit('user:status', {
        userId: socket.userId,
        isOnline: true
      });
    } catch (error) {
      console.error('Error updating user status:', error);
    }

    // Handle sending messages
    socket.on('message:send', async (data) => {
      try {
        const { receiverId, content } = data;
        
        // Create conversation ID
        const conversationId = [socket.userId, receiverId].sort().join('_');

        // Save message to database
        const message = new Message({
          conversationId,
          sender: socket.userId,
          receiver: receiverId,
          content,
          status: 'sent'
        });

        await message.save();
        await message.populate('sender', 'username email isOnline');
        await message.populate('receiver', 'username email isOnline');

        // Send to receiver if online
        const receiverSocketId = activeUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('message:new', message);
          
          // Update status to delivered
          message.status = 'delivered';
          await message.save();
        }

        // Send confirmation to sender
        socket.emit('message:sent', message);

      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('message:error', { error: 'Failed to send message' });
      }
    });

    // Handle typing indicators
    socket.on('typing:start', (data) => {
      const { receiverId } = data;
      const receiverSocketId = activeUsers.get(receiverId);
      
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing:start', {
          userId: socket.userId,
          username: socket.username
        });
      }
    });

    socket.on('typing:stop', (data) => {
      const { receiverId } = data;
      const receiverSocketId = activeUsers.get(receiverId);
      
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing:stop', {
          userId: socket.userId
        });
      }
    });

    // Handle message read receipts
    socket.on('message:read', async (data) => {
      try {
        const { messageId, senderId } = data;

        // Update message status
        await Message.findByIdAndUpdate(messageId, {
          status: 'read',
          readAt: new Date()
        });

        // Notify sender
        const senderSocketId = activeUsers.get(senderId);
        if (senderSocketId) {
          io.to(senderSocketId).emit('message:read', {
            messageId,
            readBy: socket.userId,
            readAt: new Date()
          });
        }
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    });

    // Handle disconnection
    socket.on('disconnect', async () => {
      console.log(`❌ User disconnected: ${socket.username} (${socket.userId})`);

      try {
        // Update user offline status
        await User.findByIdAndUpdate(socket.userId, {
          isOnline: false,
          socketId: null,
          lastSeen: new Date()
        });

        // Remove from active users
        activeUsers.delete(socket.userId);

        // Notify all users about offline status
        io.emit('user:status', {
          userId: socket.userId,
          isOnline: false,
          lastSeen: new Date()
        });
      } catch (error) {
        console.error('Error updating user status on disconnect:', error);
      }
    });
  });
};

module.exports = socketHandler;
