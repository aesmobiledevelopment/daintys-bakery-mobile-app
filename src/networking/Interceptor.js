import axios from 'axios';
import jwtDecode from 'jwt-decode';
import { BASE_URL } from '../constants/Constants';

// Utility to decode token and check expiration
const isTokenExpired = (token) => {
    try {
      const { exp } = jwtDecode(token);
      return Date.now() >= exp * 1000;
    } catch (e) {
      return false;
    }
  };
  const refreshToken = async () => {
    try {
      const response = await axios.post(BASE_URL+'api/token/refresh/', {
        refreshToken: 'your_refresh_token', // Replace with your refresh token logic
      });
      const { accessToken } = response.data;
      // Save the new token to your storage (e.g., AsyncStorage)
      await AsyncStorage.setItem('ACCESS_TOKEN', accessToken);
      return accessToken;
    } catch (error) {
      console.error('Failed to refresh token', error);
      throw error;
    }
  };
  
  // Axios request interceptor
    axiosInstance.interceptors.request.use(
    async (config) => {
      let token = await AsyncStorage.getItem('ACCESS_TOKEN'); // Replace with your token retrieval logic
  
      if (token && isTokenExpired(token)) {
        token = await refreshToken();
      }
  
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
  
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );
  
  export default axiosInstance;
    