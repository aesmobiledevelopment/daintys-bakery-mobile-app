import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Text, Card, Divider } from 'react-native-paper';
// import { handleInputChanged, getKeyboardType } from '../utils/inputUtils';

const PersonScreenedForm = (props) => {
  const { qid, title, child, existingData, onInputChange } = props;

  // const [inputs, setInputs] = useState({});
  const [errors, setErrors] = useState({});
  // const onInputChange = handleInputChanged(setInputs, setErrors);
  
  const [inputs, setInputs] = useState(() => {
    const initialInputs = {};
    if (existingData) {
      Object.keys(existingData).forEach(category => {
        Object.keys(existingData[category]).forEach(gender => {
          initialInputs[category + gender] = existingData[category][gender];
        });
      });
    }
    return initialInputs;
  });
  useEffect(() => {
    const initialInputs = {};
    if (existingData) {
      Object.keys(existingData).forEach(category => {
        Object.keys(existingData[category]).forEach(gender => {
          initialInputs[category + gender] = existingData[category][gender];
        });
      });
    }
    setInputs(initialInputs);
  }, [existingData]);

  const handleInputChange = (inputValue,category, gender, value) => {

    // const newValue = validateInput(value, validation);
    if (inputValue.qtype === 'T') {
      let validatedValue = value;
      switch (inputValue.validation) {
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
      console.log('validation '+validatedValue);
      setInputs((prev) => ({ ...prev, [category + gender]: validatedValue }));
      props.onInputChange(props.qid, category, gender, validatedValue); // Pass changes to parent component
      // setInputs((prev) => ({ ...prev, [id]: validatedValue }));
    } else {
      // setInputs((prev) => ({ ...prev, [id]: value }));
    }


  };
  

  return (
    <Card style={styles.card}>
      <Card.Title title={props.title} />
      <Card.Content>
        <View style={styles.sectionContainer}>
          {props.child.map((label) => (
            <View style={styles.section} key={label.text}>
              <Text style={styles.sectionTitle}>{label.text}</Text>
              <Divider style={styles.divider} />
              <View style={styles.inputRow}>
                {label.child.map((input, index) => (
                  <View style={styles.inputContainer} key={label.config.name + input.config.name}>
                    <Text>{input.text}</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder=""
                      value={inputs[label.config.name + input.config.name] || ''}
                      // onChangeText={(value) => props.onInputChange(label.text + input.text, value, 'numeric')}
                      // onChangeText={(value) => onInputChange(label.text + input.text, value, 'numeric')}
                      onChangeText={(value) => handleInputChange(input,label.config.name, input.config.name, value)}

                      keyboardType="numeric"
                    />
                    {errors[label.config.name + input.config.name] ? <Text style={styles.errorText}>{errors[label.config.name + input.config.name]}</Text> : null}
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 16,
  },
  sectionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  section: {
    flex: 1,
    marginHorizontal: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00897B',
    marginBottom: 8,
  },
  divider: {
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputContainer: {
    flex: 1,
    marginHorizontal: 4,
  },
  input: {
    backgroundColor: 'white',
  },
});

export default PersonScreenedForm;


  // console.log("REH Data",props.data)
  // const handleInputChange = (id, value) => {
  //     setInputs((prev) => ({ ...prev, [id]: value }));
  //     if (!/^\d*$/.test(value)) {
  //       setErrors((prev) => ({ ...prev, [id]: 'Please enter only numbers' }));
  //     } else {
  //       setErrors((prev) => ({ ...prev, [id]: '' }));
  //     }
  //   };