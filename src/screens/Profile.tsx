import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, TextInput as RNTextInput, TouchableOpacity, Image, StyleSheet, ScrollView, Alert, Platform, KeyboardAvoidingView, Keyboard } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL, IMAGE_URL } from '../constants/Constants';
import Toast from 'react-native-simple-toast';
import { launchImageLibrary } from 'react-native-image-picker';
import axios, { isAxiosError } from 'axios';
import CustomAlert from '../components/CustomAlert';
import CustomSuccessAlert from '../components/CustomSuccessAlert';
import { Spinner } from '@gluestack-ui/themed';
import DatePicker from 'react-native-date-picker';

const Profile: React.FC = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState<boolean>(false);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [userId, setUserId] = useState('');
  const [profileImg, setProfileImg] = useState('');
  const [profileImgName, setProfileImgName] = useState('');

  const [dialogSuccessVisible, setDialogSuccessVisible] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [navigateTo, setNavigateTo] = useState('');
  const [alertMsg, setAlertMsg] = useState('');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertVisible, setAlertVisible] = useState(false);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mediaList, setMediaList] = useState<string[]>([]);

  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const nameInputRef = useRef<RNTextInput>(null);
  const phoneInputRef = useRef<RNTextInput>(null);
  const emailInputRef = useRef<RNTextInput>(null);
  const dobInputRef = useRef<RNTextInput>(null);

  const [userDetails, setUserDetails] = useState<string[]>([]);

  const scrollViewRef = useRef<ScrollView>(null);

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  useEffect(() => {
    if (userDetails) {
      setUserDetails(userDetails);
    }
    if(profileImgName){
      setProfileImgName(profileImgName);
    }
  }, [userDetails,profileImgName]);

  const init = async () => {
    try {
      // Fetch profile id and token from AsyncStorage
      const user_detail_string = await AsyncStorage.getItem('user_detail');
      const user_detail = user_detail_string ? JSON.parse(user_detail_string) : null;
      if (user_detail) {
        setUserDetails(user_detail);
        setName(user_detail.name || '');
        // const dob = user_detail.dob; 
        // const [year, month, day] = dob.split("-");
        // const formattedDob = `${day}/${month}/${year}`;
        // setDob(formattedDob);
        setDob(user_detail.dob);
        setEmail(user_detail.email);
        setPhone(user_detail.phone_number);
        setUserId(user_detail.id);
        setProfileImg(`${IMAGE_URL}user_photos/${user_detail.photo}`);//(user_detail.photo);
        setProfileImgName(user_detail.photo);
        console.log('profile image : ', user_detail.photo);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleBackButton = () => {
    navigation.navigate('Home');
  };

  const hideAlert = () => {
    setDialogSuccessVisible(false);
    setAlertVisible(false);
    if (isSuccess) {
      navigation.goBack();
    }
  };


  const postFormData = async (url: string, data: any): Promise<any> => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      formData.append(key, data[key]);
    });
    try {
      const response = await axios.post(url, {
        headers: {
          'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737',
          'Accept': 'application/json',
        },
      })
      return response.data;
    } catch (error) {
      console.error('Error response:', error);
      throw error;
    }
  };


  const handleUploadImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        selectionLimit: 1,
        includeBase64: true,
        maxWidth: 800,
        maxHeight: 800,
      },
      (response) => {
        if (response.didCancel) {
          console.log('User cancelled media picker');
        } else if (response.errorCode) {
          console.log('MediaPicker Error: ', response.errorMessage);
        } else {
          const selectedImages = response.assets;

          // Filter out MP4 files larger than 5MB
          const validAssets = selectedImages.filter((asset) => {
            const maxFileSize = 5 * 1024 * 1024; // 5MB in bytes
            const isTooLarge = asset.fileSize && asset.fileSize > maxFileSize;

            if (isTooLarge) {
              console.log('File too large:', asset.fileName, 'Size:', asset.fileSize);
              return false; // Exclude the file
            }
            return true;
          });

          if (validAssets.length !== selectedImages.length) {
            // Alert.alert(
            //   'Upload Failed!',
            //   'The selected file is too large. Please upload a smaller file.'
            // );
            setAlertVisible(true);
            setAlertTitle('Upload Failed');
            setAlertMsg('The selected image is too large. Please choose an image smaller than 5MB.');
          } else {
            const { base64, fileName, fileSize, originalPath, type, uri } = validAssets[0];
            setSelectedImage(uri);
            setMediaList([uri]);
            console.log("Uploaded profile picture details: ", {
              fileName,
              fileSize,
              originalPath,
              type,
              uri
            });

          }
        }
      }
    );
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    setDob(`${day}/${month}/${year}`);
    setDatePickerVisible(false);
  };

  const handleUpdateProfile = () => {
    if (name.trim() == "") {
      Toast.show('Enter the name', Toast.LONG);
    } else if (dob.trim() == "") {
      Toast.show('Select the date of birth', Toast.LONG);
    } else if (!validateEmail(email)) {
      Toast.show("Please enter a valid email address", Toast.LONG);
    } else if (!validateAge(dob)) {
      Toast.show("You must be at least 18 years old", Toast.LONG);
    } else {
      handleUpdateProfileFunc();
    }
  };

  const validateEmail = (text: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!text) {
      return false;
    } else if (!emailRegex.test(text)) {
      return false;
    } else {
      return true;
    }
  };

  const validateAge = (dobString: string) => {
    const [day, month, year] = dobString.split('/').map(Number);
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1 >= 18;
    }
    return age >= 18;
  };

  const handleUpdateProfileFunc = async () => {
    console.log('update profile');
    let msg = '';
    let succMsg = '';
    const formData = new FormData();

    if (mediaList.length > 0) {
      const photoUri = mediaList[0];
      const fileName = photoUri.split('/').pop();
      const fileType = photoUri.split('.').pop();

      formData.append('photo', {
        uri: photoUri,
        type: `image/${fileType}`,
        name: fileName,
      });
    }

    formData.append('name', name);
    formData.append('email', email);
    formData.append('dob', dob);
    formData.append('phone_number', phone);
    formData.append('photo_old', profileImgName);
    formData.append('user_id', userId);

    const url = BASE_URL + 'user/update-profile';

    try {
      setLoading(true);
      console.log('Sending request to:', url);
      console.log('Sending request data as :', formData);

      const headers = {
        'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737',
        'Accept': 'application/json',
      };


      const response = await fetch(url, {
        method: 'POST',
        body: formData,
        headers: headers,
      });


      const responseJson = await response.json();

      console.log('RESPONSE : ', responseJson);

      if (responseJson.status.toLowerCase() === 'success') {
        succMsg = 'success';
        setIsSuccess(true);
        setAlertTitle('Success');
        msg = responseJson.message;
        const userData = responseJson.data;
        const userDataString = JSON.stringify(userData);
        await AsyncStorage.setItem('user_detail', userDataString);
        await AsyncStorage.setItem('username', String(userData.name));
        await AsyncStorage.setItem('photo', String(userData.photo));
      } else {
        succMsg = 'failure';
        setIsSuccess(false);
        setAlertTitle('Failure');
        msg = responseJson.message || 'Something went wrong.';
      }
    } catch (error) {
      let errorMsg = 'An unexpected error occurred';
      if (isAxiosError(error)) {
        errorMsg = error.response?.data?.message || error.response?.data?.error || 'Server error';
      } else if (error instanceof Error) {
        errorMsg = error.message;
      }
      msg = errorMsg;
      Toast.show("Error: " + errorMsg, Toast.LONG);
    } finally {
      setLoading(false);
      setAlertMsg(msg);
      if (succMsg === 'success') {
        setDialogSuccessVisible(true);
      } else {
        setAlertVisible(true);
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
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={(handleBackButton)}>
            <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Profile</Text>
          <View style={{ width: 35 }} />
        </View>
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.profileSection}>
            <View style={styles.profileImageWrapper}>
              {selectedImage ? (
                <Image
                  source={{ uri: selectedImage }}
                  style={styles.profileImage}
                />
              ) : (
                <Image
                  source={{ uri: profileImg }}
                  style={styles.profileImage}
                />
              )}
              <TouchableOpacity style={styles.cameraIconWrapper} onPress={(handleUploadImage)}>
                <Image
                  source={require('../assets/images/camera_icon.png')}
                  style={styles.cameraIcon}
                />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.formSection}>
            <Text style={styles.label}>Full Name</Text>
            <RNTextInput
              ref={nameInputRef}
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Full Name"
              onSubmitEditing={() => emailInputRef.current?.focus()}
              returnKeyType="next"
              onFocus={() => handleInputFocus(nameInputRef)}
            />
            <Text style={styles.label}>Date of Birth</Text>
            <View style={styles.inputWithIcon}>
              <RNTextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                value={dob}
                onChangeText={setDob}
                placeholder="Date of Birth"
                editable={false}
                onSubmitEditing={() => emailInputRef.current?.focus()}
                returnKeyType="next"
                onFocus={() => handleInputFocus(dobInputRef)}
              />
              <TouchableOpacity onPress={() => setDatePickerVisible(true)}>
                <Image
                  source={require('../assets/images/calendar_icon.png')}
                  style={styles.calendarIcon}
                />
              </TouchableOpacity>
            </View>
            <DatePicker
              modal
              open={datePickerVisible}
              date={selectedDate || new Date()}
              mode="date"
              onConfirm={handleDateSelect}
              onCancel={() => setDatePickerVisible(false)}
              minimumDate={new Date(1900, 0, 1)}
              maximumDate={(() => {
                const date = new Date();
                date.setFullYear(date.getFullYear() - 18);
                return date;
              })()}
            />
            <Text style={styles.label}>Email</Text>
            <RNTextInput
              ref={emailInputRef}
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              keyboardType="email-address"
              onSubmitEditing={() => phoneInputRef.current?.focus()}
              returnKeyType="next"
              onFocus={() => handleInputFocus(emailInputRef)}
            />
            <Text style={styles.label}>Phone Number</Text>
            <RNTextInput
              ref={phoneInputRef}
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="Phone Number"
              keyboardType="phone-pad"
              maxLength={10}
              onSubmitEditing={handleUpdateProfile}
              returnKeyType="done"
              onFocus={() => handleInputFocus(phoneInputRef)}
            />
            <TouchableOpacity style={styles.updateButton} onPress={(handleUpdateProfile)}>
              <Text style={styles.updateButtonText}>Update Profile</Text>
            </TouchableOpacity>
          </View>

          {loading && (
            <View style={styles.spinnerContainer}>
              <Spinner
                size={Platform.OS == 'android' ? 50 : "large"}
                color="#FAA926"
              />
            </View>
          )}
        </ScrollView>

        <CustomSuccessAlert
          visible={dialogSuccessVisible}
          title={alertTitle}
          message={alertMsg}
          onClose={hideAlert}
          navigateTo={navigateTo}
        />

        <CustomAlert
          visible={alertVisible}
          title={alertTitle}
          message={alertMsg}
          onClose={hideAlert}
          navigateTo={navigateTo}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEEEEE' },
  header: {
    backgroundColor: '#790000',
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 16,
    justifyContent: 'space-between',

  },
  backButton: { marginRight: 12 },
  backIcon: {
    width: 35,
    height: 35,
    resizeMode: 'contain',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  profileSection: {
    backgroundColor: '#EEEEEE',
    alignItems: 'center',
    paddingVertical: 24,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,

  },
  profileImageWrapper: {
    position: 'relative',
    width: 110,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileImage: {
    width: 110,
    height: 110,
    borderRadius: 20,
    backgroundColor: '#E3E3E3',
  },
  cameraIconWrapper: {
    position: 'absolute',
    bottom: 1,
    right: -5,
    backgroundColor: '#FAA926',
    borderRadius: 6,



  },
  cameraIcon: {
    width: 30,
    height: 30,
  },
  formSection: {
    backgroundColor: '#F5F5F5',
    padding: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    marginHorizontal: 0,
    marginTop: 0,
  },
  label: {
    fontWeight: 'bold',
    color: '#4B0E0B',
    marginBottom: 6,
    marginTop: 10,
    fontSize: 16,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    marginBottom: 10,
    color: '#222',
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 10,
  },
  calendarIcon: {
    marginRight: 8,
  },
  updateButton: {
    backgroundColor: '#FAA926',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  updateButtonText: {
    color: '#4B0E0B',
    fontWeight: 'bold',
    fontSize: 16,
  },
  spinnerContainer: {
    position: 'absolute',
    top: '35%',
    left: '50%',
    alignItems: 'baseline',
    transform: [{ translateX: -20 }],
    zIndex: 20,
  },
});

export default Profile;