import React, { useCallback, useEffect, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View, ImageBackground } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';


const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

const SplashScreen: React.FC = () => {
  const navigation = useNavigation();

  const [isLoggedInCheck, setIsLoggedInCheck] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setTimeout(() => {
        checkLoginStatus();
      }, 3000);
    }, [])
  );

  useEffect(() => {
    if (isLoggedInCheck) {
      console.log('isLoggedInCheck : ', isLoggedInCheck);
    }
  }, [isLoggedInCheck]);

  const checkLoginStatus = async () => {
    try {

      const isLoggedIn = await AsyncStorage.getItem('isloggedin');
      console.log('check ==> ', isLoggedIn);

      if (isLoggedIn === 'yes') {
        setIsLoggedInCheck(true);
          navigation.navigate('Home'); // Navigate to 'Home' if logged in
          //navigation.navigate('PrinterScreen');
        console.log('logged in');
      } else {
        setIsLoggedInCheck(false);
        console.log('logged out');
        await AsyncStorage.setItem('isloggedin', 'no');
        navigation.navigate('Login');
        //navigation.navigate('PrinterScreen');
      }
    } catch (error) {
      console.error('Failed to check login status:', error);
    }
  };


  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../assets/images/splash_img.png')}
        style={styles.fullScreenImage}
        resizeMode="cover"
      >
        <View style={styles.overlay1}>
          <Image source={require('../assets/images/splash_logo.png')} style={styles.logoImage} />
        </View>

      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  fullScreenImage: {
    flex: 1,
  },
  logoImage: {
    width:290,
    height:290,
  },
  overlay1: {
    position: 'absolute',
    top: '30%',
    width: screenWidth,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default SplashScreen;
