import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { Fragment, useCallback, useEffect, useState } from 'react';
import { Image, Platform } from 'react-native';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import Toast from 'react-native-simple-toast';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../constants/Constants';
import { Spinner } from '@gluestack-ui/themed';
import CustomAlert from '../components/CustomAlert';

type Product = {
  sale_price: number;
  id: string;
  name: string;
  price: number;
  stock: number;
  orderQty: string;
  inhand_stock: number;
};

// const initialProducts: Product[] = [
//   { id: '1', name: 'Breads (₹40)', price: 40, stock: 20, orderQty: '15' },
//   { id: '2', name: 'Cupcakes (₹35)', price: 35, stock: 15, orderQty: '5' },
//   { id: '3', name: 'Biscuit (₹40)', price: 40, stock: 30, orderQty: '10' },
//   { id: '4', name: 'Brownies (₹40)', price: 40, stock: 10, orderQty: '5' },
//   { id: '5', name: 'Donuts (₹40)', price: 40, stock: 10, orderQty: '5' },

// ];



const getProductPrice = (product: Product) =>
  Number((Number(product.orderQty || 0) * Number(product.sale_price || 0)).toFixed(2));

// const getProductUnitPrice = (product: Product) =>
//   Number( Number(product.sale_price || 0).toFixed(2));

const getProductUnitPrice = (product: Product) => {
  // Return product.sale_price or fallback to 0
  return typeof product.sale_price === 'number' ? product.sale_price : 0;
};

const getTotalPrice = (products: Product[]) =>
  products.reduce((sum, p) => sum + getProductPrice(p), 0).toFixed(2);

const AddSales: React.FC = ({route}) => {
  const { customerId } = route.params;
  const navigation = useNavigation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [responseMsg, setReponseMsg] = useState('');
  const [userId, setUserId] = useState('');

  const [navigateTo, setNavigateTo] = useState('');
  const [alertMsg, setAlertMsg] = useState('');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertVisible, setAlertVisible] = useState(false);

  let store_discount = 0;

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  const init = async () => {
    try {
      // Fetch profile id and token from AsyncStorage
      const storedStocks = await AsyncStorage.getItem('total_inhand_stocks');
      const totalInhandStocks = storedStocks ? JSON.parse(storedStocks) : [];
      console.log('@@ totalInhandStocks:', totalInhandStocks);
      store_discount = Number(await AsyncStorage.getItem('store_discount')) || 0;

      const userId = await AsyncStorage.getItem('user_id');
      setUserId(userId);

      setProducts(totalInhandStocks);

    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    if (userId) {
      setUserId(userId);
    }
  }, [userId]);

  const handleOrderQtyChange = (text: string, id: string) => {
    setProducts(prev =>
      prev.map(product =>
        product.id === id
          ? {
            ...product,
            orderQty: text.replace(/[^0-9]/g, '') || '',
          }
          : product
      )
    );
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


  const addSalesAPI = async () => {
    let msg = '';
    let succMsg = '';
    let dataObj = '';

    const filteredProducts = products.filter(
      product => product.orderQty && parseInt(product.orderQty) > 0
    );

    const selected_product_id: string[] = [];
    const quantity_amount: number[] = [];
    const unit_price: number[] = [];
    const total: number[] = [];
    const sale_price: number[] = [];

    filteredProducts.forEach(product => {
      const qty = parseInt(product.orderQty);
      const price = getProductPrice(product);
      const salePrice = getProductUnitPrice(product);

      selected_product_id.push(product.id);
      quantity_amount.push(qty);
      unit_price.push(price);
      total.push(qty * price);
      sale_price.push(salePrice);
    });



    const Store_Details = await AsyncStorage.getItem('Store_Details');
    const storedetails = Store_Details ? JSON.parse(Store_Details) : {};
    console.log('@@ storedetails:', storedetails);

    let companyMasterId = await AsyncStorage.getItem('company_id') || '';
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];

    const url = BASE_URL + 'sales';
    const data = {
      "customer_id": customerId,
      "status": "Final",
      "date": formattedDate,
      "selected_product_id": selected_product_id,
      "quantity_amount": quantity_amount,
      "unit_price": sale_price,
      "total": total,
      "subtotal": Number(getTotalPrice(products) || 0),
      "discount": store_discount,
      "other": 0,
      "grand_total": Number(getTotalPrice(products) || 0) - store_discount,
      "account": 1,
      "paid": Number(getTotalPrice(products) || 0) - store_discount,
      "due": 0,
      "added_by": userId,
      "company_master_id": companyMasterId,
      "note": "",
    };

    try {
      setLoading(true);
      console.log('Add Sales Request :', url, data);
      const response = await postJsonData(url, data);

      console.log('Add Sales Response  :', response);
      if (response.status.toLowerCase() === 'success') {
        succMsg = 'success';
        dataObj = response.data;
        msg = response.message;
        
        await AsyncStorage.setItem('total_inhand_stocks', JSON.stringify(response.inhand_stock));
        Toast.show(msg, Toast.LONG);
        console.log('Add customer Response :', response);
      } else {
        succMsg = 'failure';

        msg = response.message;
      }
    } catch (error) {
      Toast.show("Error : " + error, Toast.LONG);
    } finally {
      setLoading(false);

      if (succMsg === 'success') {
        //setDialogSuccessVisible(true);

        navigation.navigate('SalesOrderDetail', { dataObj });
      } else {
        // setAlertVisible(true);
      }
    }
  };


  const handleConfirmOrder = () => {
    // Validate that all products have quantity
    const productsWithoutQuantity = products.filter(
      product => !product.orderQty || parseInt(product.orderQty) === 0
    );

    if (productsWithoutQuantity.length > 0) {
      // Alert.alert(
      //   'Missing Input',
      //   `Please enter quantity for the following product(s):\n\n${productsWithoutQuantity.map(p => p.name).join(', ')}`
      // );
      setAlertVisible(true);
      setAlertTitle('Missing Input');
      // setAlertMsg(`Please enter quantity for the following product(s):\n\n${productsWithoutQuantity.map(p => p.name).join(', ')}`);
      setAlertMsg('Please enter the quantity for listed products');
      return;
    }

    // Validate that quantities don't exceed in-hand stock
    const invalidProducts = products.filter(
      product =>
        product.orderQty &&
        parseInt(product.orderQty) > product.inhand_stock
    );

    if (invalidProducts.length > 0) {
      // Alert.alert(
      //   'Error',
      //   `Order quantity cannot exceed in-hand stock for: ${invalidProducts.map(p => p.name).join(', ')}`
      // );
      setAlertVisible(true);
      setAlertTitle('Validation Error');
      setAlertMsg('Order quantity cannot exceed in-hand stock for the listed products.');
      return;
    }

    addSalesAPI();
  };

  const handleCancelOrder = () => {
    //Alert.alert('Order Cancelled!');
    Toast.show('We will get back shortly', Toast.LONG);
  };

  const handlePrint = () => {
    // Alert.alert('Print functionality coming soon!');
  };

  const hideAlert = () => {
    setAlertVisible(false);
  };

  const renderItem = ({ item, index }: { item: Product; index: number }) => (
    <View
      style={[
        styles.row,
        { backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F5F5F5' },
      ]}>
      <Text style={styles.cellText}>{item.name} (₹{item.sale_price})</Text>
      <Text style={[styles.cellText, { textAlign: 'center' }]}>{item.inhand_stock}</Text>
      <TextInput
        style={styles.input}
        value={item.orderQty}
        keyboardType="numeric"
        onChangeText={text => {
          const numValue = parseInt(text.replace(/[^0-9]/g, '') || '0');
          if (numValue <= item.inhand_stock) {
            handleOrderQtyChange(text, item.id);
          }
        }}
        maxLength={String(item.inhand_stock).length}
      />
      <Text style={[styles.cellText, { textAlign: 'center', color: '#B30000', fontWeight: 'bold' }]}>
        ₹ {getProductPrice(item).toFixed(2)}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Sale</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.cell, styles.headerCell]}>PRODUCT{'\n'}NAME</Text>
        <Text style={[styles.cell, styles.headerCell, { textAlign: 'center' }]}>IN-HAND{'\n'}STOCK</Text>
        <Text style={[styles.cell, styles.headerCell, { textAlign: 'center' }]}>ORDER{'\n'}QTY</Text>
        <Text style={[styles.cell, styles.headerCell, { textAlign: 'center' }]}>PRODUCT{'\n'}PRICE</Text>
      </View>

      {/* Product List */}
      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        style={styles.list}
      />

      {/* Bottom Section */}
      <View style={styles.bottomSection}>
        {/* Total Price */}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Subtotal :</Text>
          <Text style={styles.totalValue}>₹ {getTotalPrice(products).toLocaleString()}</Text>
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Discount :</Text>
          {/* <Text style={styles.totalValue}>₹ {store_discount.toLocaleString()}</Text> */}
          <Text style={styles.totalValue}>
            ₹ {store_discount.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Grand Total :</Text>
          {/* <Text style={styles.totalValue}>₹ {"" + (getTotalPrice(products) - store_discount).toLocaleString()}</Text> */}
          <Text style={styles.totalValue}>
            ₹ {(getTotalPrice(products) - store_discount).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmOrder}>
            <Text style={styles.confirmButtonText}>Confirm Order</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancelOrder}>
            <Text style={styles.cancelButtonText}>Cancel Order</Text>
          </TouchableOpacity>
        </View>
        {/* <TouchableOpacity style={styles.printButton} onPress={handlePrint}>
          <Text style={styles.printButtonText}>Print</Text>
        </TouchableOpacity> */}
      </View>

      {loading && (
        <View style={styles.spinnerContainer}>
          <Spinner
            size={Platform.OS == 'android' ? 50 : "large"}
            color="#FAA926"
          />
        </View>
      )}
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
  headerCell: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 0.5,
    borderColor: '#eee',
    paddingHorizontal: 8,
    backgroundColor: '#fff',
  },
  cell: { flex: 1, fontSize: 16, color: '#222' },
  cellText: { flex: 1, fontSize: 14, color: '#222' },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 6,
    textAlign: 'center',
    backgroundColor: '#FFFFFF',
    color: '#222',
  },
  list: { flex: 1 },
  bottomSection: {
    backgroundColor: '#fff',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    marginBottom: 20,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  totalLabel: { fontSize: 14, color: '#222', marginRight: 12, fontWeight: 'bold' },
  totalValue: { fontSize: 16, fontWeight: 'bold', color: '#790000', width: '28%' },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  confirmButton: {
    backgroundColor: '#FAA926',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  confirmButtonText: { color: '#4B0E0B', fontWeight: 'bold', fontSize: 16 },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#790000',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginLeft: 8,
  },
  cancelButtonText: { color: '#4B0E0B', fontWeight: 'bold', fontSize: 16 },
  printButton: {
    backgroundColor: '#FE562F',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 16,
    marginHorizontal: 100,
  },
  printButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  spinnerContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    alignItems: 'baseline',
    transform: [{ translateX: -20 }],
    zIndex: 20,
  },
});