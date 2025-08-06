import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, SafeAreaView, ScrollView, FlatList, TextInput, Alert, Platform } from 'react-native';
import { BASE_URL } from '../constants/Constants';
import Toast from 'react-native-simple-toast';
import { Spinner } from '@gluestack-ui/themed';
import { formatDate } from '../utils/dateUtils';

type Product = {
  id: string;
  name: string;
  price: number;
  orderQty: string;
  taxRate: number;
  product?: {
    name: string;
  };
  unit_price?: number;
  quantity?: string;
};


const initialProducts: Product[] = [
  { id: '1', name: 'Breads', price: 40, orderQty: '15', taxRate: 18 },
  { id: '2', name: 'Cupcakes', price: 35, orderQty: '5', taxRate: 12 },
  { id: '3', name: 'Biscuit', price: 40, orderQty: '10', taxRate: 0 },
  { id: '4', name: 'Brownies', price: 40, orderQty: '5', taxRate: 18 },
  { id: '5', name: 'Donuts', price: 40, orderQty: '5', taxRate: 18 },

];

const getFormData = async (url: string, data: any): Promise<any> => {
  const formData = new FormData();
  Object.keys(data).forEach(key => {
    formData.append(key, data[key]);
  });
  try {
    const response = await axios.get(url, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737'
      },
    })
    return response.data;
  } catch (error) {
    console.error('Error response:', error);
    throw error;
  }
};

const getProductPrice = (product: Product) =>
  Number(product.orderQty) * product.price;

const getLineTotalWithTax = (product: Product) => {
  const basePrice = getProductPrice(product);
  return basePrice * (1 + product.taxRate / 100);
};

const getTotalPrice = (products: Product[]) =>
  Number(products.reduce((sum, p) => sum + getLineTotalWithTax(p), 0).toFixed(2));

const CustomerOrderDetail: React.FC = ({ route }) => {
  const { customerOrderList } = route.params;
  const navigation = useNavigation();
  const [loading, setLoading] = useState<boolean>(false);
  const [responseMsg, setReponseMsg] = useState('');
  const [customerOrderDetailList, setCustomerOrderDetailList] = useState<any[]>([]);
  const [userId, setUserId] = useState('');
  const [customerOrderData, setCustomerOrderData] = useState<any[]>([]);

  const [products, setProducts] = useState<Product[]>(initialProducts);

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  useEffect(() => {
    if (userId) {
      setUserId(userId);
    }
  }, [userId]);

  const init = async () => {
    try {
      setUserId(await AsyncStorage.getItem('user_id') || '');
      salesOrderDetail();
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleOrderQtyChange = (text: string, id: string) => {
    setProducts(prev =>
      prev.map(product =>
        product.id === id
          ? {
            ...product,
            orderQty: text.replace(/[^0-9]/g, ''),
          }
          : product
      )
    );
  };

  const renderItem = ({ item, index }: { item: Product; index: number }) => (
    <View style={[
      styles.row,
      { backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F5F5F5' },
    ]}>
      <Text style={[styles.cellText, { flex: 2 }]}>{item.product?.name || item.name} (₹{item.unit_price || item.price})</Text>
      <Text style={[styles.cellText, { flex: 1, textAlign: 'center' }]}>{item.quantity}</Text>
      <TextInput
        style={[styles.input, { flex: 1 }]}
        value={item.quantity}
        keyboardType="numeric"
        onChangeText={(text) => handleOrderQtyChange(text, item.id)}
        editable={true}
      />
      <View style={{ flex: 0.5, alignItems: 'center' }}>
        <Image
          source={require('../assets/images/image_delete.png')}
          style={styles.uploadIcon}
        />
      </View>
    </View>
  );

  const handleApproveOrder = () => {

  };

  const handleCancelOrder = () => {
    Alert.alert('Order Cancelled!');
  };

  const salesOrderDetail = async () => {
    // const url = BASE_URL + 'users/5/visits';
    const userID = await AsyncStorage.getItem('user_id');
    const url = `${BASE_URL}customer-orders/${customerOrderList.id}`;
    const data = {};

    try {
      setLoading(true);
      console.log('@ customer order Request :', url, customerOrderList.id);
      const response = await getFormData(url, data);

      console.log('@ Customer order response :', response.status);
      if (response.status.toLowerCase() === 'success') {
        const data = response.data;
        const salesOrderData = data.order;
        setCustomerOrderData(salesOrderData);
        setCustomerOrderDetailList(data.order_details);
        console.log('order_details : ', data.order_details);
      } else {
        setCustomerOrderDetailList([]);
        Toast.show(response.message, Toast.LONG);
        setReponseMsg(response.message);
      }
    } catch (error) {
      Toast.show("Error : " + error, Toast.LONG);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Sales Order Detail</Text>
          <View style={{ width: 32 }} />
        </View>

        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>

          <View style={styles.infoContainer}>
            <View style={styles.infoSection}>

              <View style={styles.customerInfoContainer}>
                <Text style={[styles.infoText, { fontWeight: 'bold', fontSize: 24, color: '#790000', marginTop: 10 }]}>Sale Order No : {customerOrderData.reference_no}</Text>
                {/* <Text style={styles.infoText}><Text style={{ fontWeight: 'bold' }}>Order Date: </Text> {saleOrderData.sale_date}</Text>
                <Text style={styles.infoText}><Text style={{ fontWeight: 'bold' }}>Status : </Text> {saleOrderData.status}</Text> */}

                <View style={{ flexDirection: 'row', marginTop: 10 }}>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationText}>
                      <Text style={{ fontWeight: 'bold' }}>Sale Date:{'\n'}</Text>
                      {formatDate(customerOrderData.delivery_date)}
                    </Text>
                  </View>


                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationText1}>
                      <Text style={{ fontWeight: 'bold' }}>Status:{'\n'}</Text>
                      {customerOrderData.order_status}
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                  <Text style={styles.locationText}>
                    <Text style={{ fontWeight: 'bold' }}>Customer Name:{'\n'}</Text>
                    {customerOrderData.customer_id}
                  </Text>

                  <Text style={styles.locationText1}>
                    <Text style={{ fontWeight: 'bold' }}>Sale By:{'\n'}</Text>
                    {customerOrderData.updated_by}
                  </Text>
                </View>

              </View>

            </View>

            <View style={styles.infoSection}>
              <View style={styles.customerInfoContainer}>
                <View style={{ flexDirection: 'row', marginTop: 10 }}>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationText}>
                      <Text style={{ fontWeight: 'bold' }}>Customer Address:{'\n'}</Text>
                      {customerOrderData.delivery_address}
                    </Text>
                  </View>



                </View>
              </View>
            </View>



          </View>

          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.cell, styles.headerCell, { flex: 2 }]}>PRODUCT NAME</Text>
            <Text style={[styles.cell, styles.headerCell, { flex: 1, textAlign: 'center' }]}>ORDERED QTY</Text>
            <Text style={[styles.cell, styles.headerCell, { flex: 1, textAlign: 'center' }]}>DEL. QTY</Text>
            <Text style={[styles.cell, styles.headerCell, { flex: 0.5, textAlign: 'center' }]}></Text>
          </View>

          {/* Product List */}
          <FlatList
            data={customerOrderDetailList}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            style={styles.list}
          />

          {loading && (
            <View style={styles.spinnerContainer}>
              <Spinner
                size={Platform.OS == 'android' ? 50 : "large"}
                color="#FAA926"
              />
            </View>
          )}

        </ScrollView>

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          {/* Total Price */}
          <View style={styles.totalRow}>
            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Sub Total : </Text>
              <Text style={styles.displayValue}>
                ₹ {(customerOrderData.total_amount ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
              {/* ₹{getTotalPrice(products).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text> */}
            </View>
            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Other : </Text>
              <Text style={styles.displayValue}>
                ₹ {(customerOrderData.other ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Discount : </Text>
              <Text style={styles.displayValue}>
                ₹ {(customerOrderData.total_profit ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Tax Amount : </Text>
              <Text style={styles.displayValue}>
                ₹ {(customerOrderData.total_tax ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Grand Total : </Text>
              <Text style={styles.displayValue}>
                ₹ {(customerOrderData.total_cost ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.confirmButton} onPress={handleApproveOrder}>
              <Text style={styles.confirmButtonText}>Approve Order</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelOrder}>
              <Text style={styles.cancelButtonText}>Cancel Order</Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>

    </SafeAreaView>

  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#790000',
  },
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
  card: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 16,
    padding: 16,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  orderInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
    paddingHorizontal: 10,
  },
  orderNoText: {
    fontSize: 16,
    color: '#666',
    flexShrink: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#400000',
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  headerCell: { 
    color: '#fff', 
    fontWeight: 'bold', 
    fontSize: 12,
    flex: 1,
    textAlign: 'left',
  },
  cell: { 
    flex: 1, 
    fontSize: 16, 
    color: '#222',
    textAlign: 'left',
  },
  list: { 
    flex: 1,
    marginBottom: 100, // Add bottom margin to ensure content is visible above keyboard
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderColor: '#eee',
    paddingHorizontal: 8,
    backgroundColor: '#fff',
    minHeight: 50, // Ensure minimum height for touch targets
  },
  cellText: { 
    flex: 1, 
    fontSize: 14, 
    color: '#222',
    textAlign: 'left',
  },
  input: {
    width: 30,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 2,
    textAlign: 'center',
    backgroundColor: '#FFFFFF',
    color: '#222',
    marginRight: 5,
  },
  deleteIcon: {
    resizeMode: 'contain',
    width: 30,
    height: 30,
    marginRight: 30,
  },
  labelText: {
    fontWeight: 'bold',
    color: '#790000',
  },
  infoContainer: {
    flexDirection: 'column',
    paddingHorizontal: 2,
    marginBottom: 2,
  },
  infoSection: {
    flex: 1,
  },
  customerInfoContainer: {
    flexDirection: 'column',
    paddingHorizontal: 10,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 2,
    color: '#666',
  },
  locationText: {
    fontSize: 18,
    color: '#666',
    alignItems: 'center',
    flexWrap: 'wrap',
    flex: 1,
  },

  locationText1: {
    fontSize: 18,
    color: '#666',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    flex: 1,
  },
  locationText2: {
    fontSize: 18,
    color: '#666',
    alignItems: 'center',

  },

  locationText3: {
    fontSize: 18,
    color: '#666',
    alignItems: 'flex-end',

  },

  bottomSection: {
    backgroundColor: '#fff',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalRow: {
    flexDirection: 'column',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  totalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  displayLabel: {
    fontSize: 14,
    color: '#222',
  },
  displayValue: {
    color: '#790000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  spinnerContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    alignItems: 'baseline',
    transform: [{ translateX: -20 }],
    zIndex: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 10,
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
  uploadIcon: {
    width: 27,
    height: 27,
    marginBottom: 2,
    resizeMode: 'contain',
  },
});

export default CustomerOrderDetail;