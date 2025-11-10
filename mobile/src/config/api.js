// Configuration reads from .env file
// Copy .env.example to .env and update with your ngrok URL or local IP

export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
export const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || 'http://localhost:3000';
