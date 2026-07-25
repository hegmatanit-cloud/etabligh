import { create } from 'zustand';
import { authAPI } from '../lib/api';

const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,
  error: null,

  // Send OTP
  sendOTP: async (phoneNumber) => {
    set({ loading: true, error: null });
    try {
      const response = await authAPI.sendOTP(phoneNumber);
      set({ loading: false });
      return response.data;
    } catch (error) {
      set({ 
        loading: false, 
        error: error.response?.data?.message || 'خطا در ارسال کد تایید' 
      });
      throw error;
    }
  },

  // Verify OTP and login
  verifyOTP: async (phoneNumber, otp) => {
    set({ loading: true, error: null });
    try {
      const response = await authAPI.verifyOTP(phoneNumber, otp);
      const { token, data } = response.data;
      
      localStorage.setItem('token', token);
      set({ 
        user: data, 
        token, 
        isAuthenticated: true, 
        loading: false 
      });
      
      return response.data;
    } catch (error) {
      set({ 
        loading: false, 
        error: error.response?.data?.message || 'خطا در ورود' 
      });
      throw error;
    }
  },

  // Get current user
  getMe: async () => {
    set({ loading: true, error: null });
    try {
      const response = await authAPI.getMe();
      set({ user: response.data.data, loading: false });
      return response.data;
    } catch (error) {
      set({ loading: false, error: null });
      // Token might be invalid, clear it
      localStorage.removeItem('token');
      set({ token: null, isAuthenticated: false, user: null });
      throw error;
    }
  },

  // Update profile
  updateProfile: async (data) => {
    set({ loading: true, error: null });
    try {
      const response = await authAPI.updateProfile(data);
      set({ user: response.data.data, loading: false });
      return response.data;
    } catch (error) {
      set({ 
        loading: false, 
        error: error.response?.data?.message || 'خطا در بروزرسانی پروفایل' 
      });
      throw error;
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    set({ 
      user: null, 
      token: null, 
      isAuthenticated: false, 
      error: null 
    });
  },

  // Clear error
  clearError: () => set({ error: null }),
}));

export default useAuthStore;
