import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Image, ScrollView, Modal, Alert } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import axios, { isAxiosError } from 'axios';
import CustomAlert from '../components/CustomAlert';
import CustomSuccessAlert from '../components/CustomSuccessAlert';
import { Spinner } from '@gluestack-ui/themed';
import { BASE_URL } from '../constants/Constants';
import Toast from 'react-native-simple-toast';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PaymentCollection: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { storesDataDetails } = route.params || {};
  const itemId = storesDataDetails?.id;
  const companyMasterID = storesDataDetails?.company_master_id;
  const [selectedPayment, setSelectedPayment] = useState<'Cash' | 'Cheque' | 'Memo'>('Cash');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState<boolean>(false);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [mediaList, setMediaList] = useState<string[]>([]);

  const [dialogSuccessVisible, setDialogSuccessVisible] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [navigateTo, setNavigateTo] = useState('');
  const [alertMsg, setAlertMsg] = useState('');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertVisible, setAlertVisible] = useState(false);

  // Get current date in YYYY-MM-DD format
  const currentDate = new Date().toISOString().split('T')[0];

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  const init = async () => {
    try {
      console.log('payment collection id :', itemId);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const formatToIndianNumbering = (value: string) => {
    if (value === null || value === undefined) return '';

    // Remove any non-numeric characters except decimal point
    const numStr = value.toString().replace(/[^0-9.]/g, '');

    // Split into whole and decimal parts
    const [whole, decimal] = numStr.split('.');
    if (!whole) return '';

    // Format the whole number part
    const lastThree = whole.slice(-3);
    const otherNumbers = whole.slice(0, -3);
    const formattedWhole = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    const result = otherNumbers ? `${formattedWhole},${lastThree}` : lastThree;

    // Add decimal part if it exists
    return decimal ? `${result}.${decimal}` : result;
  };

  const handleAmountChange = (text: string) => {
    // Remove any non-numeric characters except decimal point
    let cleanText = text.replace(/[^0-9.]/g, '');
    
    // Handle leading zeros
    if (cleanText.startsWith('0') && cleanText.length > 1 && !cleanText.startsWith('0.')) {
      cleanText = cleanText.substring(1);
    }
    
    // Ensure only one decimal point
    const parts = cleanText.split('.');
    if (parts.length > 2) {
      return;
    }
    
    // Limit decimal places to 2
    if (parts[1] && parts[1].length > 2) {
      return;
    }

    // Don't format if the user is typing a decimal
    if (cleanText.endsWith('.')) {
      setAmount(cleanText);
      return;
    }

    const formatted = formatToIndianNumbering(cleanText);
    setAmount(formatted);
  };

  const handleUploadImage = () => {
    if (selectedPayment == 'Cash') {
      Toast.show('Cash payments do not require an image upload.', Toast.LONG);
    } else {
      launchCamera(
        {
          mediaType: 'photo',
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
              setAlertMsg('The captured image is too large. Please retake the photo under 5MB.');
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
    }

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

  const handlePayment = () => {
    if (storesDataDetails.current_due <= '0') {
      Toast.show('No outstanding balance. Please verify before collecting payment.', Toast.LONG);
    } else if (amount > storesDataDetails.current_due) {
      Toast.show('The amount received cannot exceed the outstanding balance.', Toast.LONG);
    } else {
      if (amount == '0' || amount == '') {
        Toast.show('Enter the received amount.', Toast.LONG);
      } else if (selectedPayment != 'Cash' && mediaList.length == 0) {
        Toast.show('Please upload the required files for payment.', Toast.LONG);
      } else {
        handlePaymentSubmit();
      }

    }
  };


  const handlePaymentSubmit = async () => {
    console.log('handlepayment');
    let msg = '';
    let succMsg = '';
    let userId = await AsyncStorage.getItem('user_id') || '';
    const formData = new FormData();

    if (mediaList.length > 0) {
      const photoUri = mediaList[0];
      const fileName = photoUri.split('/').pop();
      const fileType = photoUri.split('.').pop();

      formData.append('file', {
        uri: photoUri,
        type: `image/${fileType}`,
        name: fileName,
      });
    }

    formData.append('only_date', currentDate);
    formData.append('customer_id', itemId);
    // Remove commas from amount and convert to number
    const cleanAmount = amount.replace(/,/g, '');
    formData.append('amount', cleanAmount);
    formData.append('account_id', 1);
    formData.append('company_master_id', companyMasterID);
    if (selectedPayment === 'Cash') {
      formData.append('payment_type', 1);
    } else if (selectedPayment === 'Cheque') {
      formData.append('payment_type', 2);
    } else {
      formData.append('payment_type', 3);
    }
    formData.append('note', '');
    formData.append('added_by', userId);

    const url = BASE_URL + 'customer-payments';

    try {
      setLoading(true);
      console.log('Sending request to:', url);
      console.log('Sending request data as :', formData);

      const headers = {
        'Accept': 'application/json',
        'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737',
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

  const hideAlert = () => {
    setDialogSuccessVisible(false);
    setAlertVisible(false);
    if (isSuccess) {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      {/* Display the item id for demonstration */}
      {/* {itemId && (
        <Text style={{ textAlign: 'center', color: '#3C0A00', marginTop: 10 }}>Item ID: {itemId}</Text>
      )} */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Collection</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.card}>
          <Text style={styles.shopName}>{storesDataDetails.name}</Text>
          <View style={styles.creditRow}>
            <View style={styles.creditItem}>
              <Text style={styles.creditLimit}>₹ {formatToIndianNumbering(storesDataDetails.credit_limit)}</Text>
              <Text style={styles.creditLabel}>Credit Limit</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.creditItem}>
              <Text style={styles.outstanding}>₹ {storesDataDetails.current_due}</Text>
              <Text style={styles.creditLabel}>Outstanding{'\n'}Payment</Text>
            </View>
          </View>
        </View>
        <View style={styles.section}>
          <View style={styles.collectPaymentCard}>
            <Text style={styles.sectionTitle}>Collect Payment</Text>
            <View style={styles.paymentRow}>
              <TouchableOpacity
                style={[styles.paymentButton, selectedPayment === 'Cash' && styles.selectedButton]}
                onPress={() => setSelectedPayment('Cash')}
              >
                <Text style={selectedPayment === 'Cash' ? styles.selectedButtonText : styles.buttonText}>Cash</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.paymentButton, selectedPayment === 'Cheque' && styles.selectedButton]}
                onPress={() => setSelectedPayment('Cheque')}
              >
                <Text style={selectedPayment === 'Cheque' ? styles.selectedButtonText : styles.buttonText}>Cheque</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.paymentButton, selectedPayment === 'Memo' && styles.selectedButton]}
                onPress={() => setSelectedPayment('Memo')}
              >
                <Text style={selectedPayment === 'Memo' ? styles.selectedButtonText : styles.buttonText}>Memo</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.receivedAmountCard}>

            <Text style={styles.sectionTitle}>Enter received Amount</Text>

            <View style={styles.inputWrapper}>
              <Text style={styles.currencySymbol}>₹</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={handleAmountChange}
                keyboardType="decimal-pad"
                placeholder="0"
                maxLength={15}
                returnKeyType="done"
              />
            </View>

          </View>

          {selectedPayment != 'Cash' && <View style={styles.proofSection}>
            <Text style={styles.sectionTitle}>Proof Document</Text>
            <View style={styles.proofBox}>
              {selectedImage ? (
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
                  <Text style={styles.uploadText}>Upload your files here</Text>
                  <TouchableOpacity style={styles.browseButton} onPress={handleUploadImage}>
                    <Text style={styles.browseButtonText}>Browse files</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View> }
          <TouchableOpacity style={styles.submitButton} onPress={(handlePayment)}>
            <Text style={styles.submitButtonText}>Submit</Text>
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
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEEEE',
    padding: 0,
  },
  backIcon: {
    width: 35,
    height: 35,
    resizeMode: 'contain',
  },
  header: {
    backgroundColor: '#790000',
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 16,
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    position: 'relative',
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 24,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    margin: 12,
    borderRadius: 12,
    padding: 16,
  },
  collectPaymentCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 20,
  },
  receivedAmountCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 20,
    marginTop: 10,
  },
  shopName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#4B0E0E',
  },
  creditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  creditItem: {
    flex: 1,
    alignItems: 'center',
  },
  creditLimit: {
    color: '#009B3A',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  outstanding: {
    color: '#D32F2F',
    fontSize: 20,
    fontWeight: 'bold',

  },
  creditLabel: {
    color: '#636363',
    fontSize: 14,
    marginTop: 2,
    textAlign: 'center',
  },
  divider: {
    width: 1,
    height: 60,
    backgroundColor: '#E3E3E3',
    marginHorizontal: 8,
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 10,
    borderRadius: 12,
    padding: 14,
  },
  proofSection: {
    backgroundColor: '#fff',
    padding: 10,
  },
  sectionTitle: {
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 8,
    color: '#4B0E0E',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  paymentButton: {
    backgroundColor: '#4B0E0B',
    paddingVertical: 4,
    paddingHorizontal: 25,
    borderRadius: 6,
    marginHorizontal: 3,
  },
  selectedButton: {
    backgroundColor: '#FAA926',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
  },
  selectedButtonText: {
    color: '#3C0A00',
    fontSize: 15,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  currencySymbol: {
    fontSize: 18,
    marginRight: 5,
  },
  amountInput: {
    flex: 1,
    fontSize: 18,
    padding: 0,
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
  submitButton: {
    backgroundColor: '#FAA926',
    margin: 10,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#4B0E0B',
    fontWeight: 'bold',
    fontSize: 14,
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
  spinnerContainer: {
    position: 'absolute',
    top: '35%',
    left: '50%',
    alignItems: 'baseline',
    transform: [{ translateX: -20 }],
    zIndex: 20,
  },
});

export default PaymentCollection;