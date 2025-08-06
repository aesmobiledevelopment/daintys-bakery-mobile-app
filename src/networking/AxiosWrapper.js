import axios from 'axios';

class AxiosWrapper {
  constructor() {
    this.axiosInstance = axios.create({
      baseURL: 'https://api.example.com', // Replace with your API base URL
      timeout: 5000, // Set a timeout for requests
    });
  }

  // Method for making a POST request
  async post(url, data) {
    try {
      const response = await this.axiosInstance.post(url, data);
      return response.data;
    } catch (error) {
      console.error('Error making POST request:', error);
      throw error;
    }
  }

  // Method for making a GET request
  async get(url) {
    try {
      const response = await this.axiosInstance.get(url);
      return response.data;
    } catch (error) {
      console.error('Error making GET request:', error);
      throw error;
    }
  }

  // Method for making a POST request with parameters
  async postWithParams(url, params, data) {
    try {
      const response = await this.axiosInstance.post(url, data, {
        params: params,
      });
      return response.data;
    } catch (error) {
      console.error('Error making POST request with parameters:', error);
      throw error;
    }
  }

  // Method for making a GET request with parameters
  async getWithParams(url, params) {
    try {
      const response = await this.axiosInstance.get(url, { params: params });
      return response.data;
    } catch (error) {
      console.error('Error making GET request with parameters:', error);
      throw error;
    }
  }
  
  async postFormData (url, data) {
  // const postFormData = async (url, data) => {
    // Create a new FormData object
    const formData = new FormData();
    
    // Append your data to the formData object
    Object.keys(data).forEach(key => {
      formData.append(key, data[key]);
    });
  
    try {
      // Make the POST request with the form data
      const response = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
  
      // Handle the response
      console.log('Response:', response.data);
      return response.data;
    } catch (error) {
      // Handle the error
      console.error('Error:', error);
      throw error;
    }
  };

}

export default AxiosWrapper.postFormData;
