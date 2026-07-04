// Single place to point the app at your backend.
//
// - Android Emulator (AVD):  10.0.2.2 maps to your PC's localhost. (default below)
// - Physical device (Expo Go): replace with your PC's LAN IP, e.g. "192.168.1.23".
// - iOS Simulator: "localhost" works fine.
const HOST = "10.0.2.2";
const PORT = 5000;

export const API_BASE_URL = `http://${HOST}:${PORT}/api`;
export const SOCKET_URL = `http://${HOST}:${PORT}`;
