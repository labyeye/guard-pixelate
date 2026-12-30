import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, setTokens, clearTokens } from './api';

export const login = async (email, password) => {
  const res = await authAPI.login(email, password);
  const { user, accessToken, refreshToken } = res.data;
  await setTokens(accessToken, refreshToken);
  await AsyncStorage.setItem('user', JSON.stringify(user));
  return user;
};

export const logout = async () => {
  try {
    await authAPI.logout();
  } catch {}
  await clearTokens();
};

export const getStoredUser = async () => {
  const raw = await AsyncStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
};

export const changePassword = async (currentPassword, newPassword) => {
  return authAPI.changePassword(currentPassword, newPassword);
};
