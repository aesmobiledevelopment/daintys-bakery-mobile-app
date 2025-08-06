import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { Image } from 'react-native';
import Autocomplete from 'react-native-autocomplete-input';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../constants/Constants';
import axios, { isAxiosError } from 'axios';
import Toast from 'react-native-simple-toast';
import Profile from './Profile';
import CustomAlert from '../components/CustomAlert';
import CustomSuccessAlert from '../components/CustomSuccessAlert';
import { Spinner } from '@gluestack-ui/themed';

// Product type
interface Product {
  id: string;
  name: string;
  price: number;
  orderQty: string;
  sale_price?: number;
}

let PRODUCT_SUGGESTIONS: Product[] = [
  { id: '1', name: 'Breads', price: 1000, orderQty: '' },
  { id: '2', name: 'Cupcakes', price: 25, orderQty: '' },
  { id: '3', name: 'Biscuit', price: 30, orderQty: '' },
  { id: '4', name: 'Brownies', price: 40, orderQty: '' },
  { id: '5', name: 'Donuts', price: 50, orderQty: '' },
  { id: '6', name: 'Croissant', price: 60, orderQty: '' },
  { id: '7', name: 'Muffin', price: 70, orderQty: '' },
  { id: '8', name: 'Bagel', price: 80, orderQty: '' },
];

const EMPTY_PRODUCT: Product = { id: '0', name: '', price: 0, orderQty: '' };

const getProductPrice = (product: Product): number => {
  const qty = parseInt(product.orderQty || '0', 10);
  const price = (product.sale_price || 0) * qty;
  return parseFloat(price.toFixed(2));
};

const getTotalPrice = (products: Product[]): number => {
  const total = products.reduce((sum: number, p: Product) => sum + getProductPrice(p), 0);
  return parseFloat(total.toFixed(2));
};

const AddSales: React.FC = ({ route }) => {
  const { customerId } = route.params;
  const navigation = useNavigation();
  const [products, setProducts] = useState<Product[]>([{ ...EMPTY_PRODUCT }]);
  const [activeRow, setActiveRow] = useState<number | null>(null);
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState<boolean>(false);
  const [responseMsg, setReponseMsg] = useState('');

  const [dialogSuccessVisible, setDialogSuccessVisible] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [navigateTo, setNavigateTo] = useState('');
  const [alertMsg, setAlertMsg] = useState('');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertVisible, setAlertVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  const init = async () => {
    try {
      setUserId(await AsyncStorage.getItem('user_id') || '');
      console.log('add new sales');
      getAllProducts();
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    if (userId) {
      setUserId(userId);
    }
    if (products) {
      const last = products[products.length - 1];
      if (
        last &&
        last.name.trim() !== '' &&
        last.orderQty &&
        parseInt(last.orderQty, 10) > 0
      ) {
        setProducts((prev) => [...prev, { ...EMPTY_PRODUCT, id: last.id }]);
      }
    }
  }, [userId, products]);

  // Handle product name change with autocomplete
  const handleNameChange = (text: string, idx: number) => {
    setProducts((prev) => {
      const updated = [...prev];
      updated[idx].name = text;
      // Reset price if name is changed
      updated[idx].sale_price = 0;
      return updated;
    });
  };

  // When a suggestion is selected
  const handleSelectSuggestion = (suggestion: Product, idx: number) => {
    setProducts((prev) => {
      const updated = [...prev];
      updated[idx].id = suggestion.id;
      updated[idx].name = suggestion.name;
      updated[idx].sale_price = parseFloat((suggestion.sale_price ?? 0).toFixed(2));
      return updated;
    });
    setActiveRow(null);
  };

  // Handle quantity change
  const handleOrderQtyChange = (text: string, idx: number) => {
    setProducts((prev) => {
      const updated = [...prev];
      updated[idx].orderQty = text.replace(/[^0-9]/g, '');
      return updated;
    });
  };

  // Add a new row if the last row is filled
  // React.useEffect(() => {
  //   const last = products[products.length - 1];
  //   if (
  //     last &&
  //     last.name.trim() !== '' &&
  //     last.orderQty &&
  //     parseInt(last.orderQty, 10) > 0
  //   ) {
  //     setProducts((prev) => [...prev, { ...EMPTY_PRODUCT, id: Date.now().toString() }]);
  //   }
  // }, [products]);

  // Filter suggestions for autocomplete
  const getFilteredSuggestions = (query: string): Product[] => {
    if (!query) return [];
    return PRODUCT_SUGGESTIONS.filter((p) =>
      p.name.toLowerCase().includes(query.toLowerCase())
    );
  };

  // Render a single product row
  const renderProductRow = ({ item, index }: { item: Product; index: number }) => {
    const suggestions = getFilteredSuggestions(item.name);
    const showDropdown =
      activeRow === index &&
      item.name.length > 0 &&
      suggestions.length > 0;
    return (
      <View style={[styles.productRow, { zIndex: activeRow === index ? 9999 : 1, position: 'relative' }]}>
        {/* Autocomplete */}
        <View style={{ flex: 2, marginRight: 8, }}>
          <Autocomplete
            data={showDropdown ? suggestions : []}
            value={item.name}
            onChangeText={(text: string) => {
              handleNameChange(text, index);
              setActiveRow(index);
            }}
            containerStyle={{
              zIndex: 1,
              position: 'relative',
            }}
            inputContainerStyle={{
              borderWidth: 1,
              borderColor: '#ccc',
              borderRadius: 5,
              paddingHorizontal: 10,
            }}
            listContainerStyle={{
              backgroundColor: '#fff',
              borderColor: '#ccc',
              borderWidth: 0,
              maxHeight: 350,
              zIndex: 999,
              position: 'absolute', // Ensure it floats above
              top: 45,
              width: '100%',
            }}
            flatListProps={{
              keyExtractor: (s: Product) => s.id,
              renderItem: ({ item: suggestion }: { item: Product }) => (
                <TouchableOpacity
                  style={{ padding: 10 }}
                  onPress={() => handleSelectSuggestion(suggestion, index)}
                >
                  <Text>{suggestion.name} ({suggestion.code})</Text>
                </TouchableOpacity>
              ),
            }}
          />
        </View>
        {/* Price */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={styles.cellText}>{item.sale_price ? `₹ ${item.sale_price.toFixed(2)}` : ''}</Text>
        </View>
        {/* Quantity */}
        <View style={{ flex: 1, marginHorizontal: 4 }}>
          <TextInput
            style={[styles.input, { height: 40 }]}
            value={item.orderQty}
            keyboardType="numeric"
            onChangeText={(text: string) => handleOrderQtyChange(text, index)}
            maxLength={5}
          />
        </View>
        {/* Product Price */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[styles.cellText, { color: '#B30000', fontWeight: 'bold' }]}>
            ₹ {getProductPrice(item).toFixed(2) || ''}
          </Text>
        </View>
      </View>
    );
  };

  // Only show rows that have at least a name or qty (except the last empty row)
  const visibleRows = products.filter(
    (p, idx) =>
      idx === products.length - 1 ||
      p.name.trim() !== '' || (p.orderQty && parseInt(p.orderQty, 10) > 0)
  );

  const getFormData = async (url: string, data: any): Promise<any> => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      formData.append(key, data[key]);
    });
    try {
      const response = await axios.get(url, {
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

  const postJsonData = async (url: string, data: any): Promise<any> => {
    try {
      const response = await axios.post(url, data, {
        headers: {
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



  const getAllProducts = async () => {
    const userID = await AsyncStorage.getItem('user_id');
    const url = `${BASE_URL}products`;
    const data = {};
    try {
      setLoading(true);
      console.log('@ customer order detail Request :', url);
      const response = await getFormData(url, data);

      //console.log('@ Customer order response :', response.status);
      if (response.status.toLowerCase() === 'success') {
        const data = response.data;
        PRODUCT_SUGGESTIONS = data;
      } else {
        Toast.show(response.message, Toast.LONG);
        setReponseMsg(response.message);
      }
    } catch (error) {
      console.error('Error in salesOrderDetail:', error);
      Toast.show("Error : " + error, Toast.LONG);
    } finally {
      setLoading(false);
    }
  };

  // Handle Confirm Order button
  const handleConfirmButton = async () => {
    let msg = '';
    let succMsg = '';
    setLoading(true);
    try {
      const today = new Date();
      const formattedDate = today.toISOString().split('T')[0];

      let companyMasterId = await AsyncStorage.getItem('company_id') || '';

      const orderProducts = products.filter(
        (p) => p.name.trim() !== '' && p.orderQty && parseInt(p.orderQty, 10) > 0 && p.sale_price
      );
      if (orderProducts.length === 0) {
        Toast.show('Please add at least one product with quantity.', Toast.LONG);
        return;
      }
      if (!userId) {
        Toast.show('User ID not found.', Toast.LONG);
        return;
      }
      // Prepare order data
      const orderItems = orderProducts.map((p) => ({
        product_id: p.id,
        unit_price: p.sale_price,
        quantity: parseInt(p.orderQty, 10),
        sub_total: getProductPrice(p),
        cost: getProductPrice(p),
        Profit: 0,
      }));
      const subtotal = orderItems.reduce((sum, item) => sum + item.total_price, 0);
      const payload = {
        customer_id: customerId,
        company_master_id:companyMasterId,
        created_by: userId,
        order_type: "Online",
        delivery_date: formattedDate,
        total_product: orderItems.length,
        total_amount: getTotalPrice(products).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        total_cost: getTotalPrice(products).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        total_profit: 0,
        order_state: 0,
        products: orderItems,
      };

      console.log('add new sales request : ', payload);
      const url = `${BASE_URL}customer-orders`;
      const response = await postJsonData(url, payload);
      if (response.status.toLowerCase() === 'success') {
        succMsg = 'success';
        setIsSuccess(true);
        setAlertTitle('Success');
        msg = response.message;
      } else {
        succMsg = 'failure';
        setIsSuccess(false);
        setAlertTitle('Failure');
        msg = response.message || 'Something went wrong.';
      }
    } catch (error: any) {
      let errorMsg = 'An unexpected error occurred';
      if (isAxiosError(error)) {
        errorMsg = error.response?.data?.message || error.response?.data?.error || 'Server error';
      } else if (error instanceof Error) {
        errorMsg = error.message;
      }
      msg = errorMsg;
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
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Sale Request</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Table Header */}
        <View style={styles.tableHeader}>
          <Text style={[styles.headerCell, { flex: 2, textAlign: 'center' }]}>PRODUCT NAME</Text>
          <Text style={[styles.headerCell, { flex: 1, textAlign: 'center' }]}>PRICE</Text>
          <Text style={[styles.headerCell, { flex: 1, textAlign: 'center' }]}>ORDER{'\n'}QTY</Text>
          <Text style={[styles.headerCell, { flex: 1, textAlign: 'center' }]}>PRODUCT PRICE</Text>
        </View>

        {/* Product List */}
        <FlatList
          data={visibleRows}
          keyExtractor={(_, idx) => idx.toString()}
          renderItem={renderProductRow}
          contentContainerStyle={{ paddingBottom: activeRow !== null ? 250 : 20 }}
          keyboardShouldPersistTaps="handled"
          style={{ zIndex: 20 }}
          removeClippedSubviews={false}
        />

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Price</Text>
            <Text style={styles.totalValue}>₹{getTotalPrice(products).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
          </View>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmButton}>
              <Text style={styles.confirmButtonText}>Confirm Order</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      {loading && (
        <View style={styles.spinnerContainer}>
          <Spinner
            size={Platform.OS == 'android' ? 50 : "large"}
            color="#FAA926"
          />
        </View>
      )}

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

    </SafeAreaView>
  );
};

export default AddSales;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#790000',
    paddingTop: 10,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  backIcon: {
    width: 37,
    height: 37,
    resizeMode: 'contain',
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#400000',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  headerCell: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginHorizontal: 8,
    borderRadius: 8,
    marginBottom: 6,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
    zIndex: 1,
  },
  cellText: { fontSize: 15, color: '#222', textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 0,
    paddingVertical: 6,
    paddingHorizontal: 6,
    backgroundColor: 'transparent',
    color: '#222',
    fontSize: 13,
    minWidth: 20,
    textAlign: 'center',
    height: 40,
    textAlignVertical: 'center',
  },
  dropdown: {
    backgroundColor: '#fff',
    zIndex: 9999,
    elevation: 1000,
    maxHeight: 350,
    position: 'absolute',
    left: 0,
    right: 0,
    top: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  suggestionItem: {
    padding: 12,
    backgroundColor: 'transparent',
    fontSize: 15,
    color: '#222',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    borderRadius: 0,
    width: '100%',
  },
  bottomSection: {
    backgroundColor: '#fff',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  totalLabel: { fontSize: 14, color: '#222', marginRight: 12 },
  totalValue: { fontSize: 16, fontWeight: 'bold', color: '#790000' },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  confirmButton: {
    backgroundColor: '#FAA926',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  confirmButtonText: { color: '#4B0E0B', fontWeight: 'bold', fontSize: 16 },
  autocompleteInput: {
    height: 40,
    fontSize: 13,
    paddingVertical: 2,
    paddingHorizontal: 6,
    color: '#222',
    backgroundColor: 'transparent',
    textAlignVertical: 'center',
  },
  autocompleteContainer: {
    flex: 1,
    position: 'relative',
    zIndex: 9999,
    elevation: 1000,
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