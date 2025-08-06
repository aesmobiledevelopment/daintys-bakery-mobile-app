import axios from 'axios';

const getData = async (url, params = {}, accessToken = null) => {
  // Define headers
  const headers = {};

  // Add access token to headers if available
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  try {
    // Make the GET request with the query parameters
    const response = await axios.get(url, {
      params,
      headers
    });

    // Handle the response
    console.log('Response:', response.data);
    return response.data;
  } catch (error) {
    // Handle the error
    if (error.response) {
      // Server responded with a status other than 2xx
      console.error('Error Response:', error.response.data);
      throw new Error(`Error: ${error.response.status} - ${error.response.data}`);
    } else if (error.request) {
      // Request was made but no response was received
      console.error('Error Request:', error.request);
      throw new Error('No response received from the server');
    } else {
      // Something happened in setting up the request
      console.error('Error Message:', error.message);
      throw new Error(error.message);
    }
  }
};

export default getData;
