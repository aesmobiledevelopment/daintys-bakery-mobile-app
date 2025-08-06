import React, { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View, ImageBackground, TextInput as RNTextInput, KeyboardAvoidingView, Platform, ScrollView, Keyboard, BackHandler } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Spinner } from '@gluestack-ui/themed';
import Toast from 'react-native-simple-toast';
import { BASE_URL } from '../constants/Constants';
import axios from 'axios';


const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

const Login: React.FC = () => {
  const navigation = useNavigation();
  const scrollViewRef = useRef<ScrollView>(null);

  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const usernameInputRef = useRef<RNTextInput>(null);
  const passwordInputRef = useRef<RNTextInput>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {

      const onBackPress = () => {
        BackHandler.exitApp();
        return true;
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () =>
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, [])
  );

  const postFormData = async (url: string, data: any): Promise<any> => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      formData.append(key, data[key]);
    });

    try {
      const response = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error response:', error);
      throw error;
    }
  };

  const handleUsernameChange = (text) => {
    setUsername(text);
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
  };

  const accountLogin = async () => {
    if (username.trim() === "") {
      Toast.show("Please enter your username", Toast.LONG);
    } else if (password.trim() === "") {
      Toast.show("Password required", Toast.LONG);
    } else {
      const url = BASE_URL + 'mobilelogin';

      const data = {
        email: username,
        password: password,
      };

      try {
        setLoading(true);

        console.log('@@ Login Request :', url, data);

        const response = await postFormData(url, data);

        console.log('@@ Login Response :', response);

        console.log('@@ Login Response Status :', response.status);

        if (response.status.toLowerCase() === 'success') {
          const userData = response.user;
          const userDataString = JSON.stringify(userData);

          console.log('@@ Login Response :', userData, userData.id);

          // store data
          await AsyncStorage.setItem('isloggedin', 'yes');
          // await AsyncStorage.setItem('token', response.token);
          await AsyncStorage.setItem('user_id', String(userData.id));
          await AsyncStorage.setItem('user_detail', userDataString);
          await AsyncStorage.setItem('role', String(userData.role));
          await AsyncStorage.setItem('permission_role', String(userData.permission_role));
          await AsyncStorage.setItem('company_id', String(userData.company_id));
          await AsyncStorage.setItem('username', String(userData.name));
          await AsyncStorage.setItem('photo', String(userData.photo));
          // await AsyncStorage.setItem('permission_role', String(userData.permission_role));
          // await AsyncStorage.setItem('menu_data', JSON.stringify(userData.menu_data));

          // if (userData.permission_role == '3') {
          //   navigation.navigate('Home');
          // } else if (userData.permission_role == '4') {
          //   navigation.navigate('Dashboard');
          // }
          navigation.navigate('Home');

        } else {
          Toast.show(response.message, Toast.LONG);
          // navigation.navigate('ManagerDashboard');
        }
      } catch (error) {
        //console.error('Error :', );
        Toast.show("Error : " + error, Toast.LONG);
      } finally {
        setLoading(false);
      }
    }
  };

  const scrollToInput = (ref: React.RefObject<RNTextInput>) => {
    ref.current?.measure((x, y, width, height, pageX, pageY) => {
      scrollViewRef.current?.scrollTo({
        y: pageY - 100,
        animated: true
      });
    });
  };

  const handleInputFocus = (ref: React.RefObject<RNTextInput>) => {
    setTimeout(() => {
      scrollToInput(ref);
    }, 100);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Fragment>
        <SafeAreaView
          edges={['top']}
          style={{ flex: 0, backgroundColor: '#790000' }}
        />
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={true}
        >
          <View style={styles.overlay1}>
            <Image source={require('../assets/images/login_logo.png')} style={styles.loginLogo} />
          </View>
          <View style={styles.loginText}>
            <Text style={styles.signinText}>
              <Text style={styles.signinYellow}>Sign in</Text>
              <Text style={styles.signinWhite}> to your Account</Text>
            </Text>
            <Text style={styles.helloText}>Hello there, sign in to continue!</Text>
          </View>
          <View style={styles.loginContainer}>
            <View style={styles.formControl}>
              <Text style={styles.heading}>Login</Text>
              <Text style={styles.inputHeading}>User name</Text>
              <View style={styles.inputContainer}>
                <RNTextInput
                  ref={usernameInputRef}
                  style={styles.input}
                  placeholder="Enter your user name"
                  value={username}
                  onChangeText={handleUsernameChange}
                  onSubmitEditing={() => passwordInputRef.current?.focus()}
                  returnKeyType="next"
                  onFocus={() => handleInputFocus(usernameInputRef)}
                />

              </View>
              {loading && (
                <View style={styles.spinnerContainer}>
                  <Spinner size="large" color="#FAA926" />
                </View>
              )}
            </View>

            <View style={styles.formControl}>
              <Text style={styles.inputHeading}>Password</Text>
              <View style={styles.inputContainer}>
                <RNTextInput
                  ref={passwordInputRef}
                  style={styles.input}
                  placeholder="Enter your password"
                  value={password}
                  onChangeText={handlePasswordChange}
                  secureTextEntry={true}
                  onSubmitEditing={accountLogin}
                  returnKeyType="done"
                  // onFocus={handlePasswordFocus}
                  onFocus={() => handleInputFocus(passwordInputRef)}
                />

              </View>
            </View>
            <TouchableOpacity style={styles.button} onPress={accountLogin}>
              <Text style={styles.buttonText}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Fragment>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    // backgroundColor: '#790000',
    flexGrow: 1,
    backgroundColor: '#790000',
    justifyContent: 'flex-start', // or 'center' if you want to center vertically
    paddingBottom: 40,
  },
  overlay1: {
    justifyContent: 'center',
    alignItems: 'center',
    margin: '10%',
  },
  loginLogo: {

  },
  loginText: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: '20%',
    marginRight: '20%',
  },
  signinText: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  signinYellow: {
    color: '#FAA926',
  },
  signinWhite: {
    color: '#FFFFFF',
  },
  helloText: {
    color: '#FFFFFF',
    fontSize: 13,
    marginTop: '2%',
  },
  loginContainer: {
    backgroundColor: '#EEEEEE',
    padding: 20,
    width: '80%',
    alignSelf: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginTop: '5%',
  },

  formControl: {
    marginBottom: 20,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 2,
    marginLeft: 5,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#4B0E0B',
  },
  inputHeading: {
    fontSize: 16,
    marginBottom: 10,
    color: '#5b5b5c',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#b7b6b8',
    borderWidth: 1,
    borderRadius: 4,
    height: 40,
  },
  spinnerContainer: {
    position: 'absolute',
    top: 20,
    left: '50%',
    transform: [{ translateX: -20 }],
    zIndex: 20,
  },
  button: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    paddingBottom: 10,
    paddingTop: 10,
    borderRadius: 8,
    backgroundColor: '#FAA926',
    alignItems: 'center',
    margin: 5,
  },
  buttonText: {
    alignSelf: 'center',
    fontSize: 16,
    color: '#4B0E0B',
    fontWeight: 'bold',
  },
});

export default Login;
