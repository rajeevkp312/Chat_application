import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Keyboard,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import socketService from '../services/socket';

export default function ChatScreen({ route, navigation }) {
  const { user: otherUser } = route.params;
  const { user: currentUser } = useAuth();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserOnline, setOtherUserOnline] = useState(otherUser.isOnline);
  const flatListRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [inputHeight, setInputHeight] = useState(0);
  const EXTRA_BOTTOM = Platform.OS === 'android' ? 100 : 0;
  const [navBarHeight, setNavBarHeight] = useState(0);

  useEffect(() => {
    navigation.setOptions({ title: otherUser.username });
    fetchMessages();
    setupSocketListeners();

    // Helpers to compute heights from current Dimensions
    const computeKeyboardFromDims = () => {
      const windowH = Dimensions.get('window').height;
      const screenH = Dimensions.get('screen').height;
      const statusH = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : (insets.top || 0);
      const totalDiff = Math.max(0, screenH - windowH - statusH);
      const kh = Math.max(0, totalDiff - (navBarHeight || 0));
      setKeyboardHeight(kh);
    };

    // Keyboard listeners (Android/iOS)
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        const h = e?.endCoordinates?.height;
        if (h && h > 0) setKeyboardHeight(h);
        else computeKeyboardFromDims();
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        const windowH = Dimensions.get('window').height;
        const screenH = Dimensions.get('screen').height;
        const statusH = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : (insets.top || 0);
        const navH = Math.max(0, screenH - windowH - statusH);
        setNavBarHeight(navH);
        setKeyboardHeight(0);
      }
    );

    // Initial compute from dimensions and subscribe to changes
    computeKeyboardFromDims();
    const dimSub = Dimensions.addEventListener('change', computeKeyboardFromDims);

    // Auto-focus input after a short delay
    setTimeout(() => {
      inputRef.current?.focus();
    }, 500);

    return () => {
      showSub.remove();
      hideSub.remove();
      dimSub?.remove?.();
      socketService.off('message:new', handleNewMessage);
      socketService.off('message:sent', handleMessageSent);
      socketService.off('typing:start', handleTypingStart);
      socketService.off('typing:stop', handleTypingStop);
      socketService.off('user:status', handleUserStatus);
      socketService.off('message:read', handleMessageRead);
    };
  }, []);

  const setupSocketListeners = () => {
    socketService.on('message:new', handleNewMessage);
    socketService.on('message:sent', handleMessageSent);
    socketService.on('typing:start', handleTypingStart);
    socketService.on('typing:stop', handleTypingStop);
    socketService.on('user:status', handleUserStatus);
    socketService.on('message:read', handleMessageRead);
  };

  const handleNewMessage = (message) => {
    if (message.sender._id === otherUser._id) {
      setMessages((prev) => [...prev, message]);
      socketService.markMessageAsRead(message._id, message.sender._id);
    }
  };

  const handleMessageSent = (message) => {
    setMessages((prev) => [...prev, message]);
  };

  const handleTypingStart = (data) => {
    if (data.userId === otherUser._id) {
      setIsTyping(true);
    }
  };

  const handleTypingStop = (data) => {
    if (data.userId === otherUser._id) {
      setIsTyping(false);
    }
  };

  const handleUserStatus = (data) => {
    if (data.userId === otherUser._id) {
      setOtherUserOnline(data.isOnline);
    }
  };

  const handleMessageRead = (data) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg._id === data.messageId ? { ...msg, status: 'read' } : msg
      )
    );
  };

  const fetchMessages = async () => {
    try {
      const response = await api.get(`/conversations/${otherUser._id}/messages`);
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = () => {
    if (!inputText.trim()) return;

    socketService.sendMessage(otherUser._id, inputText.trim());
    setInputText('');
    socketService.stopTyping(otherUser._id);
  };

  const handleInputChange = (text) => {
    setInputText(text);

    if (text.trim()) {
      socketService.startTyping(otherUser._id);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        socketService.stopTyping(otherUser._id);
      }, 2000);
    } else {
      socketService.stopTyping(otherUser._id);
    }
  };

  const renderMessage = ({ item }) => {
    const isMyMessage = item.sender._id === currentUser.id;

    return (
      <View
        style={[
          styles.messageContainer,
          isMyMessage ? styles.myMessage : styles.otherMessage,
        ]}
      >
        <Text style={styles.messageText}>{item.content}</Text>
        <View style={styles.messageFooter}>
          <Text style={styles.messageTime}>
            {new Date(item.createdAt).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            })}
          </Text>
          {isMyMessage && (
            <Text style={styles.messageTick}>
              {item.status === 'read' ? '✓✓' : item.status === 'delivered' ? '✓✓' : '✓'}
            </Text>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const baseSafe = Math.max(insets.bottom, navBarHeight) + EXTRA_BOTTOM;
  const bottomOffset = (keyboardHeight > 0 ? keyboardHeight : 0) + baseSafe;

  return (
    <View style={styles.safeArea}>
      <View style={styles.statusBar}>
        <Text style={styles.statusText}>
          {otherUserOnline ? 'Online' : 'Offline'}
        </Text>
      </View>

      <View style={styles.flexContainer}>
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item._id}
          contentContainerStyle={[
            styles.messagesList,
            { paddingBottom: inputHeight + bottomOffset },
          ]}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No messages yet</Text>
            </View>
          }
        />

        {isTyping && (
          <View style={styles.typingContainer}>
            <Text style={styles.typingText}>{otherUser.username} is typing...</Text>
          </View>
        )}

        <View
          style={[
            styles.inputContainer,
            { bottom: bottomOffset },
          ]}
          onLayout={(e) => setInputHeight(e.nativeEvent.layout.height)}
        >
          <TextInput
            ref={inputRef}
            style={styles.input}
            value={inputText}
            onChangeText={handleInputChange}
            placeholder="Type a message..."
            multiline
            maxLength={1000}
            autoFocus={true}
          />
          <TouchableOpacity
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={sendMessage}
            disabled={!inputText.trim()}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#007AFF',
  },
  flexContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBar: {
    padding: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    color: '#666',
  },
  messagesList: {
    padding: 15,
    flexGrow: 1,
  },
  messageContainer: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 15,
    marginBottom: 10,
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
  },
  messageText: {
    fontSize: 16,
    color: '#333',
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  messageTime: {
    fontSize: 11,
    color: '#999',
  },
  messageTick: {
    fontSize: 12,
    color: '#4CAF50',
  },
  typingContainer: {
    padding: 10,
    paddingLeft: 15,
  },
  typingText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  inputContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    alignItems: 'center',
    zIndex: 100,
    elevation: 20,
  },
  input: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  sendButtonDisabled: {
    backgroundColor: '#99c9ff',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});
