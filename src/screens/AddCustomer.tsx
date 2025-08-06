import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, TextInput as RNTextInput, TouchableOpacity, Image, StyleSheet, ScrollView, FlatList, Alert, Platform, Modal } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { BASE_URL } from '../constants/Constants';
import Toast from 'react-native-simple-toast';
import axios, { isAxiosError } from 'axios';
import CustomSuccessAlert from '../components/CustomSuccessAlert';
import CustomAlert from '../components/CustomAlert';
import { Spinner } from '@gluestack-ui/themed';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { KeyboardAvoidingView } from 'react-native';

interface Company {
  id: number;
  name: string;
}

interface State {
  id: number;
  name: string;
  gst_state_code: string;
  country_code: string;
}

const AddCustomer: React.FC = () => {
  const navigation = useNavigation();

  //const [dropdown, setDropdown] = useState({ visible: false, selectedCompany: { id: 0, name: 'Select Company' } });

  const [dropdown, setDropdown] = useState({
    visible: false,
    selectedCompanies: [] as { id: number; name: string }[],
  });


  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [address, setAddress] = useState('');
  const [mediaList, setMediaList] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [responseMsg, setReponseMsg] = useState('');
  const [companies, setCompanies] = useState<Company[]>([]);

  const nameInputRef = useRef<RNTextInput>(null);
  const phoneInputRef = useRef<RNTextInput>(null);
  const emailInputRef = useRef<RNTextInput>(null);
  const addressInputRef = useRef<RNTextInput>(null);

  const [dialogSuccessVisible, setDialogSuccessVisible] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [navigateTo, setNavigateTo] = useState('');
  const [alertMsg, setAlertMsg] = useState('');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertVisible, setAlertVisible] = useState(false);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showImagePreview, setShowImagePreview] = useState(false);

  const [userId, setUserId] = useState('');

  const [dropdownss, setDropdownss] = useState({ visible: false, selectedState: { id: 0, name: 'Select State', gst_state_code: '0', country_code: '0' } });
  const [stateList, setStateList] = useState<State[]>([]);

  const scrollViewRef = useRef<ScrollView>(null);

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  useEffect(() => {
    if (stateList) {
      setStateList(stateList);
    }
  }, [userId, stateList]);

  const init = async () => {
    try {
      console.log('user id :', await AsyncStorage.getItem('user_id'));
      setUserId(await AsyncStorage.getItem('user_id') || '');
      const storedList = await AsyncStorage.getItem('state_list');
      setStateList(storedList ? JSON.parse(storedList) : []);
      loadCompanyList();
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleBackButton = () => {
    navigation.navigate('StoresList');
  };

  const handleSubmitButton = () => {
    const selectedCompaniesIds = dropdown.selectedCompanies.map(c => c.id);
    console.log('@@ SelectedCompaniesIds : ', selectedCompaniesIds);
    // if (JSON.stringify([dropdown.selectedCompany.id]) === "[0]") {
    //   Toast.show("Select the company", Toast.LONG);
    // } 
    if (dropdown.selectedCompanies.length === 0) {
      Toast.show("Select at least one company", Toast.LONG);
     
    }else if (JSON.stringify([dropdownss.selectedState.id]) === "0") {
      Toast.show("Select the state", Toast.LONG);
    } else if (name.trim() === "") {
      Toast.show("Enter the store name", Toast.LONG);
    } else if (phone.trim() === "") {
      Toast.show("Enter the phone number", Toast.LONG);
    } else if (!validateEmail(email)) {
      Toast.show("Please enter a valid email address", Toast.LONG);
    } else if (address.trim() === "") {
      Toast.show("Enter the address", Toast.LONG);
    } else if (mediaList.length == 0) {
      Toast.show("Upload the store image", Toast.LONG);
    } else {
      addCustomer();
    }
  };

  const handleCompanySelect = (company: Company) => {
    console.log('company', company);
    setDropdown({ visible: false, selectedCompany: company });
  };

  const handleStateSelect = (state: State) => {
    console.log('state', state);
    setDropdownss({ visible: false, selectedState: state });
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
            // if (asset.fileName) {
            //   console.log('file size : ', asset.fileName, ':', asset.fileSize, '-', 5 * 1024 * 1024);
            //   return asset.fileSize <= 5 * 1024 * 1024; // 5MB in bytes
            // }
            // return true; // For non-MP4 files, accept them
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
            // console.log('added media');
            // if (validAssets[0]?.uri) {
            //   setSelectedImage(validAssets[0].uri);
            //   setMediaList([validAssets[0].uri]);

            //   console.log("Uploaded profile picture URI: ", selectedImage);
            // }
            // Extracting the relevant properties from the first valid asset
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

  const handleDeleteImage = () => {
    setSelectedImage(null);
    setMediaList([]);
  };

  const handleViewImage = () => {
    setShowImagePreview(true);
  };

  const handleClosePreview = () => {
    setShowImagePreview(false);
  };

  const postJsonData = async (url: string, data: any): Promise<any> => {
    try {
      const response = await axios.post(url, data, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error response:', error);
      throw error;
    }
  };

  const getFormData = async (url: string, data: any): Promise<any> => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      formData.append(key, data[key]);
    });
    try {
      const response = await axios.get(url, {
        headers: {
          'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737'
        },
      })
      return response.data;
    } catch (error) {
      console.error('Error response:', error);
      throw error;
    }
  };

  const addCustomer = async () => {
    let msg = '';
    let succMsg = '';
    const formData = new FormData();
    const selectedCompaniesIds = dropdown.selectedCompanies.map(c => c.id);

    formData.append('name', name);
    formData.append('phone', phone);


    formData.append('email', email);
    formData.append('opening_balance', 0.00);
    formData.append('opening_balance_type', 'Credit');

    formData.append('credit_limit', '0.00');
    formData.append('date_of_birth', '');
    formData.append('date_of_anniversary', '');
    formData.append('address', address);
    formData.append('note', '');
    formData.append('customer_type', '');
    //formData.append('company_master_id[]', dropdown.selectedCompany.id);
    formData.append('company_master_id[]', selectedCompaniesIds);
    // formData.append('company_master_id', JSON.stringify([dropdown.selectedCompany.id]));

    if (mediaList.length > 0) {
      const photoUri = mediaList[0];
      const fileName = photoUri.split('/').pop();
      const fileType = photoUri.split('.').pop();

      formData.append('photo', {
        uri: photoUri,
        type: `image/${fileType}`,
        name: fileName,
      });

      console.log("Customer image Filename : ", fileName, " ,file type : ", fileType, " ,uri : ", photoUri);
    }

    formData.append('added_by', userId);
    formData.append('state_id', dropdownss.selectedState.id);

    const url = BASE_URL + 'customers';

    try {
      setLoading(true);
      console.log('Sending request to:', url);
      console.log('Sending request data as :', formData);

      const headers = {
        'Accept': 'application/json',
        'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737'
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
      //Toast.show("Error: " + errorMsg, Toast.LONG);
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

  const addCustomer_old = async () => {
    let msg = '';
    let succMsg = '';

    const formData = new FormData();

    if (mediaList.length > 0) {
      console.log('upload images : ', mediaList.length);
      mediaList.forEach((uri, index) => {
        const fileName = uri.split('/').pop(); // Extract file name
        const fileType = uri.split('.').pop(); // Extract file extension

        formData.append(`photo`, {
          uri: uri,
          type: `image/${fileType}`,
          name: fileName,
        });

        console.log("Customer image Filename : ", fileName, " ,file type : ", fileType, " ,uri : ", uri);
        // rn_image_picker_lib_temp_2e006342-b7e3-4e2d-a425-bc546bb16152.jpg
        // jpg
        // file:///data/user/0/com.aes.daintysbakery/cache/rn_image_picker_lib_temp_2e006342-b7e3-4e2d-a425-bc546bb16152.jpg

      });
    }

    const url = BASE_URL + 'customers';
    const data = {
      "name": name,
      "phone": phone,
      "email": email,
      "opening_balance": 0.00,
      "opening_balance_type": "Credit",
      "credit_limit": 0.00,
      "date_of_birth": "1990-01-01",
      "date_of_anniversary": "2010-01-01",
      "address": address,
      "note": "Regular customer",
      "customer_type": "Retail",
      "company_master_id": dropdown.selectedCompany.id,
      "photo": formData,
    };

    try {
      setLoading(true);
      console.log('Store submit :', url, data);
      const response = await postJsonData(url, data);

      console.log('Add customer Response Status :', response);
      if (response.status.toLowerCase() === 'success') {
        succMsg = 'success';
        setIsSuccess(true);
        setAlertTitle('Success');
        msg = response.message;
        console.log('Add customer Response :', response);
      } else {
        succMsg = 'failure';
        setIsSuccess(false);
        setAlertTitle('Failure');
        msg = response.message;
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

  const loadCompanyList = async () => {
    const url = `${BASE_URL}companies`;
    const data = {};

    try {
      setLoading(true);
      console.log('Store List Request :', url, data);
      const response = await getFormData(url, data);

      console.log('Store List Response Status :', response.status);
      if (response.status.toLowerCase() === 'success') {
        const data = response.data;
        setCompanies(data);
      } else {
        Toast.show(response.message, Toast.LONG);
        setReponseMsg(response.message);
      }
    } catch (error) {
      Toast.show("Error : " + error, Toast.LONG);
    } finally {
      setLoading(false);
    }
  };

  const hideAlert = () => {
    setDialogSuccessVisible(false);
    setAlertVisible(false);
    if (isSuccess) {
      navigation.goBack();
    }
  };

  const validateEmail = (text: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!text) {
      setEmailError('Email is required');
      return false;
    } else if (!emailRegex.test(text)) {
      setEmailError('Please enter a valid email address');
      return false;
    } else {
      setEmailError('');
      return true;
    }
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    validateEmail(text);
  };

  const handleAddressChange = (text) => {
    const lines = text.split('\n');
    // Prevent more than 4 lines
    if (lines.length > 4) return;
    setAddress(text);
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

  const toggleCompanySelection = (company: { id: number; name: string }) => {
    setDropdown((prevState) => {
      const alreadySelected = prevState.selectedCompanies.find(c => c.id === company.id);
      if (alreadySelected) {
        return {
          ...prevState,
          selectedCompanies: prevState.selectedCompanies.filter(c => c.id !== company.id),
        };
      } else {
        return {
          ...prevState,
          selectedCompanies: [...prevState.selectedCompanies, company],
        };
      }
    });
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
          <Text style={styles.headerTitle}>Add Store</Text>
          <View style={{ width: 35 }} />
        </View>
        <ScrollView ref={scrollViewRef} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={styles.formSection}>
            {/* Company drop down */}
            <Text style={styles.label}>
              Company  <Text style={{ color: 'red' }}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => {
                setDropdownss((prevState) => ({ ...prevState, visible: false }));
                setDropdown((prevState) => ({ ...prevState, visible: !prevState.visible }));
              }}
            >
              {/* <Text style={styles.dropdownText}>
                {dropdown.selectedCompany.name || 'Select Company'}
              </Text> */}
              <Text style={styles.dropdownText}>
                {dropdown.selectedCompanies.length > 0
                  ? dropdown.selectedCompanies.map(c => c.name).join(', ')
                  : 'Select Company'}
              </Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>

            {dropdown.visible && (
              // <View style={styles.dropdownList}>
              //   <FlatList
              //     data={[{ id: 0, name: 'Select Company' }, ...companies]}
              //     keyExtractor={(item) => item.id.toString()}
              //     renderItem={({ item }) => (
              //       <TouchableOpacity
              //         style={styles.dropdownItem}
              //         onPress={() => handleCompanySelect(item)}
              //       >
              //         <Text style={styles.dropdownItemText}>{item.name}</Text>
              //       </TouchableOpacity>
              //     )}
              //   />
              // </View>

              <View style={styles.dropdownList}>
                <FlatList
                  data={companies}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => {
                    const isSelected = dropdown.selectedCompanies.some(c => c.id === item.id);
                    return (
                      <TouchableOpacity
                        style={[
                          styles.dropdownItem,
                          isSelected && { backgroundColor: '#e0f7fa' },
                        ]}
                        onPress={() => toggleCompanySelection(item)}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Image
                            source={
                              isSelected
                                ? require('../assets/images/checkbox_selected.png')
                                : require('../assets/images/checkbox_unselected.png')
                            }
                            style={{ width: 25, height: 25, marginRight: 10 }}
                            resizeMode="contain"
                          />
                          <Text style={styles.dropdownItemText}>{item.name}</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  }}
                />

                {/* Done & Clear All Buttons */}
                <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 10 }}>
                  <TouchableOpacity
                    style={[styles.button, { backgroundColor: '#4CAF50',margin:10 }]}
                    onPress={() =>
                      setDropdown((prev) => ({ ...prev, visible: false }))
                    }
                  >
                    <Text style={styles.buttonText}>Done</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.button, { backgroundColor: '#607D8B',margin:10 }]}
                    onPress={() =>
                      setDropdown((prev) => ({ ...prev, selectedCompanies: [] }))
                    }
                  >
                    <Text style={styles.buttonText}>Clear All</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.button, { backgroundColor: '#f44336',margin:10 }]}
                    onPress={() =>
                      setDropdown((prev) => ({ ...prev, visible: false }))
                    }
                  >
        <Text style={styles.buttonText}>Close</Text>
      </TouchableOpacity>
                </View>
              </View>
            )}
            {/* State drop down */}
            <Text style={styles.label}>
              State  <Text style={{ color: 'red' }}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => {
                setDropdown((prevState) => ({ ...prevState, visible: false }));
                setDropdownss((prevState) => ({ ...prevState, visible: !prevState.visible }));
              }}
            >
              <Text style={styles.dropdownText}>
                {dropdownss.selectedState.name || 'Select State'}
              </Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>

            {dropdownss.visible && (
              <View style={styles.dropdownListss}>
                <ScrollView nestedScrollEnabled={true} style={{ maxHeight: 200 }}>
                  <FlatList
                    data={[{ id: 0, name: 'Select State' }, ...stateList]}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={styles.dropdownItem}
                        onPress={() => handleStateSelect(item)}
                      >
                        <Text style={styles.dropdownItemText}>{item.name}</Text>
                      </TouchableOpacity>
                    )}
                    scrollEnabled={true}
                  />
                </ScrollView>
              </View>
            )}
            {/* StoreName */}
            <Text style={styles.label}>
              Store Name  <Text style={{ color: 'red' }}>*</Text>
            </Text>
            <View style={styles.inputWithIcon}>
              <RNTextInput
                ref={nameInputRef}
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                value={name}
                onChangeText={setName}
                placeholder="Enter the store name"
                onSubmitEditing={() => phoneInputRef.current?.focus()}
                returnKeyType="next"
                onFocus={() => handleInputFocus(nameInputRef)}
              />
            </View>
            <Text style={styles.label}>
              Phone  <Text style={{ color: 'red' }}>*</Text>
            </Text>
            <View style={styles.inputWithIcon}>
              <RNTextInput
                ref={phoneInputRef}
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter the phone number"
                keyboardType="phone-pad"
                onSubmitEditing={() => emailInputRef.current?.focus()}
                returnKeyType="next"
                maxLength={10}
                onFocus={() => handleInputFocus(phoneInputRef)}
              />
            </View>
            <Text style={styles.label}>
              Email  <Text style={{ color: 'red' }}>*</Text>
            </Text>
            <RNTextInput
              ref={emailInputRef}
              style={[styles.input]}
              value={email}
              onChangeText={handleEmailChange}
              placeholder="Enter the email"
              keyboardType="email-address"
              onSubmitEditing={() => addressInputRef.current?.focus()}
              returnKeyType="next"
              onFocus={() => handleInputFocus(emailInputRef)}
            />
            {/* {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null} */}
            <Text style={styles.label}>
              Address  <Text style={{ color: 'red' }}>*</Text>
            </Text>
            <RNTextInput
              ref={addressInputRef}
              style={styles.input}
              value={address}
              onChangeText={handleAddressChange}
              placeholder="Enter the address"
              multiline={true}
              numberOfLines={4}
              textAlignVertical='top'
              maxLength={255}
              onFocus={() => handleInputFocus(addressInputRef)}
            />
            <Text style={styles.label}>
              Upload Store Image  <Text style={{ color: 'red' }}>*</Text>
            </Text>
            <View style={styles.proofBox}>
              {selectedImage ? (
                // <View style={styles.imagePreviewContainer}>
                //   <Image source={{ uri: selectedImage }} style={styles.previewImage} />
                //   <View style={styles.imageActions}>
                //     <TouchableOpacity style={styles.imageActionButton} onPress={handleViewImage}>
                //       <Text style={styles.imageActionText}>View</Text>
                //     </TouchableOpacity>
                //     <TouchableOpacity style={styles.imageActionButton} onPress={handleDeleteImage}>
                //       <Text style={styles.imageActionText}>Delete</Text>
                //     </TouchableOpacity>
                //   </View>
                // </View>
                <TouchableOpacity style={styles.imagePreviewContainer} onPress={handleViewImage}>
                  <Image source={{ uri: selectedImage }} style={styles.previewImage} />

                  {/* Delete icon in the top-right corner */}
                  <View style={styles.imageActions}>
                    <TouchableOpacity onPress={handleDeleteImage}>
                      <Image
                        source={require('../assets/images/image_delete.png')}
                        style={styles.uploadIcon}
                      />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>

              ) : (
                <>
                  <Image source={require('../assets/images/upload.png')} style={styles.uploadIcon} />
                  <Text style={styles.uploadText}>Upload store image here</Text>
                  <TouchableOpacity style={styles.browseButton} onPress={handleUploadImage}>
                    <Text style={styles.browseButtonText}>Browse files</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>

            <TouchableOpacity style={styles.updateButton} onPress={(handleSubmitButton)}>
              <Text style={styles.updateButtonText}>Submit</Text>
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

        {/* Image Preview Modal */}
        <Modal
          visible={showImagePreview}
          transparent={true}
          animationType="fade"
          onRequestClose={handleClosePreview}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <TouchableOpacity style={styles.closeButton} onPress={handleClosePreview}>
                <Image source={require('../assets/images/btn_cancel.png')} style={styles.cancelbutton} />
              </TouchableOpacity>
              {selectedImage && (
                <Image
                  source={{ uri: selectedImage }}
                  style={styles.fullScreenImage}
                  resizeMode="contain"
                />
              )}
            </View>
          </View>
        </Modal>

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
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  
  buttonText: {
    color: '#fff',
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
    fontSize: 15,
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
  proofBox: {
    borderWidth: 2,
    borderColor: '#AD9190',
    borderStyle: 'dashed',
    borderRadius: 5,
    alignItems: 'center',
    padding: 10,
    marginTop: 6,
  },
  uploadIcon: {
    width: 35,
    height: 35,
    marginBottom: 8,
    resizeMode: 'contain',
  },
  uploadText: {
    color: '#3C0A00',
    marginBottom: 8,
    fontSize: 12,
  },
  browseButton: {
    borderWidth: 1,
    borderColor: '#3C0A00',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 5,
  },
  browseButtonText: {
    color: '#4b0e0b',
  },
  dropdown: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    color: '#222',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  dropdownText: { fontSize: 18 },
  dropdownArrow: { fontSize: 16, marginLeft: 8 },
  dropdownList: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    maxHeight: 200,
    zIndex: 1000,
  },
  dropdownListss: {
    position: 'absolute',
    top: 152,
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  dropdownItem: {
    padding: 10,
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#333',
  },
  spinnerContainer: {
    position: 'absolute',
    top: '35%',
    left: '50%',
    alignItems: 'baseline',
    transform: [{ translateX: -20 }],
    zIndex: 20,
  },
  imagePreviewContainer: {
    width: '100%',
    alignItems: 'center',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 2,
  },
  imageActions: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1,
  },
  imageActionButton: {
    backgroundColor: '#FAA926',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },
  imageActionText: {
    color: '#4B0E0B',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    height: '80%',
    position: 'relative',
  },
  fullScreenImage: {
    width: '100%',
    height: '100%',
  },
  closeButton: {
    position: 'absolute',
    top: -40,
    right: 0,
    zIndex: 1,
    width: 20,
    height: 20,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#4B0E0B',
    fontSize: 24,
    fontWeight: 'bold',
  },
  cancelbutton: {
    width: 30,
    height: 30,
  },
});

export default AddCustomer;