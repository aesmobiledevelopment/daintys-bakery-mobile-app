// utils/inputUtils.js
export const handleInputChange = (formData, setInputs, setErrors) => (id, value) => {
    const currentQuestion = formData.find(item => item.id === id);
  
    if (currentQuestion.qtype === 'T') {
      let validatedValue = value;
      switch (currentQuestion.validation) {
        case '0': // Digit
          validatedValue = value.replace(/[^0-9]/g, '');
          break;
        case '1': // Number
          validatedValue = value.replace(/[^0-9]/g, '');
          break;
        case '2': // Alphabet
          validatedValue = value.replace(/[^a-zA-Z]/g, '');
          break;
        case '3': // Alpha Numeric
          validatedValue = value.replace(/[^a-zA-Z0-9]/g, '');
          break;
        case '6': // Mobile Number
          validatedValue = value.replace(/[^0-9]/g, '').slice(0, 10); // Assuming a mobile number is up to 10 digits
          break;
        case '7': // Landline
          validatedValue = value.replace(/[^0-9]/g, '').slice(0, 10); // Assuming a landline number is up to 10 digits
          break;
        case '8': // Date
          validatedValue = value.replace(/[^0-9/]/g, ''); // Allow numbers and slash for date
          break;
        case '9': // Time
          validatedValue = value.replace(/[^0-9:]/g, ''); // Allow numbers and colon for time
          break;
        case '10': // Only Alpha Numeric
          validatedValue = value.replace(/[^a-zA-Z0-9]/g, '');
          break;
        case '12': // Auto Calculate
          // Implement auto calculation logic here if necessary
          break;
        default:
          break;
      }
      setInputs((prev) => ({ ...prev, [id]: validatedValue }));
    } else {
      setInputs((prev) => ({ ...prev, [id]: value }));
    }
  };
  
  export const getKeyboardType = (validation) => {
    switch (validation) {
      case '0':
        // "numeric"
      case '1':
      case '6':
      case '7':
        return 'numeric';
      case '8': // Date
      case '9': // Time
        return 'default'; // You might want to use 'default' and add additional logic to format dates/times
      default:
        return 'default';
    }
  };
  // utils/inputUtils.js
export const handleInputChanged = (setInputs, setErrors) => (key, value, validation) => {
  
    const newValue = validateInput(value, validation);
    setInputs((prevInputs) => ({ ...prevInputs, [key]: newValue }));
    if (validation && !isValid(value, validation)) {
      setErrors((prevErrors) => ({ ...prevErrors, [key]: 'Invalid input' }));
    } else {
      setErrors((prevErrors) => ({ ...prevErrors, [key]: '' }));
    }
  };
  
  const validateInput = (value, validation) => {
    switch (validation) {
      case 'numeric':
        return value.replace(/[^0-9]/g, '');
      // Add other validation cases here if needed
      default:
        return value;
    }
  };
  
  const isValid = (value, validation) => {
    switch (validation) {
      case 'numeric':
        return /^[0-9]+$/.test(value);
      // Add other validation cases here if needed
      default:
        return true;
    }
  };
  