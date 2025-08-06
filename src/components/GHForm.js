import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Input, Text, Box, Divider, VStack, HStack, Heading, InputField } from '@gluestack-ui/themed';

const GHForm = (props) => {
  const { qid, title, child, existingData, onInputChange } = props;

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

  const handleInputChange = (inputValue, category, gender, value) => {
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
    setInputs((prev) => ({ ...prev, [category + gender]: validatedValue }));
    props.onInputChange(props.qid, category, gender, validatedValue); // Pass changes to parent component
  };

  return (
    <Box style={styles.card}>
      <Heading>{props.title}</Heading>
      <VStack space={4}>
        {props.child.map((label) => (
          <Box key={label.text} style={styles.section}>
             <Text fontSize="md" color="#00897B" fontWeight="bold" textAlign="left">
             {label.text}
            </Text>
            <Divider my={2} />
            <HStack space={4}>
              {label.child.map((input) => (
                <VStack key={label.config.name + input.config.name} style={styles.inputContainer}>
                  <Heading size="md" fontWeight="600" textAlign="center">{input.text}</Heading>
                  {/* <Text>{input.text}</Text>  */}
                  <Input
                 
                  >
                    <InputField 
                     style={styles.textInput}
                     placeholder=""
                    value={inputs[label.config.name + input.config.name] || ''}
                    onChangeText={(value) => handleInputChange(input, label.config.name, input.config.name, value)}
                    keyboardType="numeric"

              />
                </Input>
                  {/* {errors[label.config.name + input.config.name] && (
                    <Text style={styles.errorText}>{errors[label.config.name + input.config.name]}</Text>
                  )} */}
                </VStack>
              ))}
            </HStack>
          </Box>
        ))}
      </VStack>
    </Box>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 16,
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  section: {
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00897B',
    marginBottom: 8,
  },
  inputContainer: {
    flex: 1,
    marginHorizontal: 4,
  },
  textInput: {
    backgroundColor: 'white',
  },
  errorText: {
    color: 'red',
    marginTop: 4,
  },
});

export default GHForm;
