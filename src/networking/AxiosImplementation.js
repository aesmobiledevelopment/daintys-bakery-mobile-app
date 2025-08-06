import AxiosWrapper from './AxiosWrapper';

const api = new AxiosWrapper();

// Example usage of the wrapper class methods
api.post('/users', { name: 'John Doe', age: 30 })
  .then(response => {
    console.log('POST request successful:', response);
  })
  .catch(error => {
    console.error('POST request error:', error);
  });

api.get('/users')
  .then(response => {
    console.log('GET request successful:', response);
  })
  .catch(error => {
    console.error('GET request error:', error);
  });

api.postWithParams('/users', { id: 1 }, { name: 'John Doe', age: 30 })
  .then(response => {
    console.log('POST request with parameters successful:', response);
  })
  .catch(error => {
    console.error('POST request with parameters error:', error);
  });

api.getWithParams('/users', { id: 1 })
  .then(response => {
    console.log('GET request with parameters successful:', response);
  })
  .catch(error => {
    console.error('GET request with parameters error:', error);
  });
