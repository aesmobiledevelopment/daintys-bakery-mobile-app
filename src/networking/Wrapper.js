import axios from 'axios';

const postFormData = async (url, data, accessToken = null) => {
  // Create a new FormData object
  const formData = new FormData();
  
  // Append your data to the formData object
  Object.keys(data).forEach(key => {
    formData.append(key, data[key]);
  });

  // Define headers
  const headers = {
    'Content-Type': 'multipart/form-data',
  };

  // Add access token to headers if available
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  console.log(url);
  console.log(formData);
  console.log(headers);

  try {
    // Make the POST request with the form data
    const response = await axios.post(url, formData, { headers });

    // Handle the response
    console.log('Response:', response.data);
    return response.data;
  } catch (error) {
    // Handle the error
    console.error('Error:', error);
    throw error;
  }
};

export default postFormData;

