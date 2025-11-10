const Message = require('../models/Message');

// Get conversation messages
exports.getConversationMessages = async (req, res) => {
  try {
    const { id: otherUserId } = req.params;
    const currentUserId = req.user._id;

    // Create conversation ID (sorted to ensure consistency)
    const conversationId = [currentUserId, otherUserId].sort().join('_');

    // Fetch messages
    const messages = await Message.find({ conversationId })
      .populate('sender', 'username email isOnline')
      .populate('receiver', 'username email isOnline')
      .sort({ createdAt: 1 });

    res.json({ messages });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Server error fetching messages' });
  }
};

// Mark messages as read
exports.markMessagesAsRead = async (req, res) => {
  try {
    const { senderId } = req.body;
    const receiverId = req.user._id;

    const conversationId = [senderId, receiverId].sort().join('_');

    await Message.updateMany(
      {
        conversationId,
        sender: senderId,
        receiver: receiverId,
        status: { $ne: 'read' }
      },
      {
        $set: {
          status: 'read',
          readAt: new Date()
        }
      }
    );

    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: 'Server error marking messages as read' });
  }
};
