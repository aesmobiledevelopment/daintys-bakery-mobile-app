import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  Image,
  Alert,
} from 'react-native';
import { BASE_URL } from '../constants/Constants';
import Toast from 'react-native-simple-toast';
import { Spinner } from '@gluestack-ui/themed';
import { formatDate } from '../utils/dateUtils';
import axios from 'axios';
import CustomAlert from '../components/CustomAlert';
import CustomSuccessAlert from '../components/CustomSuccessAlert';

type Product = {
  id: string;
  name: string;
  price: number;
  orderQty: string;
  taxRate: number;
  product?: {
    name: string;
    sale_price?: number;
    unit_price?: number;
  };
  quantity?: string;
  delivery_quantity?: string;
};

const SalesOrderDetailHistory: React.FC = ({ route }) => {
  const { customerOrderList } = route.params;
  const navigation = useNavigation();
  const [loading, setLoading] = useState<boolean>(false);
  const [responseMsg, setReponseMsg] = useState('');
  const [orderData, setOrderData] = useState<any>({});
  const [customerOrderDetailList, setCustomerOrderDetailList] = useState<any[]>([]);
  const [userId, setUserId] = useState('');
  const [salesStatusList, setSalesStatusList] = useState<any[]>([]);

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

  useEffect(() => {
    if (userId) {
      setUserId(userId);
    }
    if (salesStatusList) {
      setSalesStatusList(salesStatusList);
      console.log('salesStatusList : ', salesStatusList);
    }
  }, [userId, salesStatusList]);

  const init = async () => {
    try {
      setUserId(await AsyncStorage.getItem('user_id') || '');
      const statusdata = await AsyncStorage.getItem('sales_status_list');
      if (statusdata) {
        setSalesStatusList(JSON.parse(statusdata));
      }
      salesOrderDetail();
    } catch (error) {
      console.error('Error fetching data:', error);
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

  const handleDelQtyChange = (value: string, productId: string) => {
    // console.log('handleDelQtyChange called with:', { value, productId });
    setCustomerOrderDetailList(prevList => {
      const newList = prevList.map(item => {
        if (item.id === productId) {
          // console.log('Updating item:', item.id, 'with new delivery_quantity:', value);
          return { ...item, delivery_quantity: value };
        }
        return item;
      });
      //console.log('New list after update:', newList);
      return newList;
    });
  };

  const handleDeleteProduct = (productId: string) => {
    setCustomerOrderDetailList(prevList =>
      prevList.filter(item => item.id !== productId)
    );
  };

  const salesOrderDetail = async () => {
    const userID = await AsyncStorage.getItem('user_id');
    const url = `${BASE_URL}customer-orders/${customerOrderList.id}`;
    const data = {};
    try {
      setLoading(true);
      console.log('@ customer order detail Request :', url, customerOrderList.id);
      const response = await getFormData(url, data);

      //console.log('@ Customer order response :', response.status);
      if (response.status.toLowerCase() === 'success') {
        const data = response.data;
        setOrderData(data.order);
        setCustomerOrderDetailList(data.order_details);
      } else {
        setCustomerOrderDetailList([]);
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

  const renderProductItem = ({ item, index }: { item: Product; index: number }) => {
    //console.log('Rendering product item:', item.delivery_quantity);
    return (
      // <View style={styles.productRow}>
      //   <Text style={styles.productName}>{item.product?.name}</Text>
      //   <Text style={styles.orderedQty}>₹{item.product?.sale_price?.toFixed(2)}</Text>
      //   <Text style={styles.orderedQty}>{item.quantity}</Text>
      //   <Text style={styles.orderedQty}>₹{item.sub_total.toFixed(2)}</Text>
      // </View>
      <View style={[
            styles.row,
            { backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F5F5F5' },
          ]}>
            <Text style={styles.cellText}>{item.product?.name}</Text>
            <Text style={[styles.cellText, { textAlign: 'center', marginLeft: 30 }]}>₹{item.product?.sale_price?.toFixed(2)}</Text>
            <Text style={[styles.cellText, { textAlign: 'center', }]}>{item.quantity}</Text>
            <Text style={[styles.cellText, { textAlign: 'right', }]}>₹{item.sub_total.toFixed(2)}</Text>
          </View>
    );
  };

  const hideAlert = () => {
    setDialogSuccessVisible(false);
    setAlertVisible(false);
    if (isSuccess) {
      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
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
            <View style={styles.orderInfo}>
              <Text style={styles.orderNoText}>
                <Text style={styles.labelText}>Customer Info : </Text>
              </Text>
            </View>
            <View style={styles.customerInfoContainer}>
              <Text style={styles.infoText}>{customerOrderList.customer.name}</Text>
              <Text style={styles.infoText}>{customerOrderList.customer.address}</Text>
              <Text style={styles.infoText}>{customerOrderList.customer.phone}</Text>
            </View>
          </View>

          <View style={styles.infoSection}>
            <View style={styles.orderInfo}>
              <Text style={styles.orderNoText}>
                <Text style={styles.labelText}>Order Info : </Text>
              </Text>
            </View>
            <View style={styles.customerInfoContainer}>
              <Text style={[styles.infoText , {color:'#790000' , fontWeight:'bold'}]}>Order No : {orderData.reference_no}</Text>
              <Text style={styles.infoText}>Order Date : {orderData.delivery_date ? formatDate(orderData.delivery_date) : ''}</Text>
              <Text style={styles.infoText}>Status : {salesStatusList.find(status => status.id === orderData.order_state)?.name ?? 'Static'}
              </Text>
            </View>
          </View>
        </View>

        {/* Table Header */}
        <View style={styles.tableHeader}>
          <Text style={[styles.cell, styles.headerCell , {marginLeft:10}]}>PRODUCT{'\n'}NAME</Text>
          <Text style={[styles.cell, styles.headerCell, { textAlign: 'center', marginLeft: 10 }]}>UNIT{'\n'}PRICE</Text>
          <Text style={[styles.cell, styles.headerCell, { textAlign: 'center' }]}>ORDERED{'\n'}QUANTITY</Text>
          
          <Text style={[styles.cell, styles.headerCell, { textAlign: 'center' }]}>TOTAL{'\n'}AMOUNT</Text>
        </View>

        {/* Product List */}
        <FlatList
          data={customerOrderDetailList}
          renderItem={renderProductItem}
          keyExtractor={item => item.id}
          style={styles.list}
        />

      </ScrollView>

      {/* Bottom Section */}
      <View style={styles.bottomSection}>
          {/* Total Price */}
          <View style={styles.totalRow}>
            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Sub Total : </Text>
              <Text style={styles.displayValue}>
                ₹ {(orderData.total_amount ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
              {/* ₹{getTotalPrice(products).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text> */}
            </View>
        
            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Total Cost : </Text>
              <Text style={styles.displayValue}>
                ₹ {(orderData.total_cost ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.buttonRow}>
            {/* <TouchableOpacity style={styles.confirmButton}>
              <Text style={styles.confirmButtonText}>Print</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Download</Text>
            </TouchableOpacity> */}
          </View>

          </View>
          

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

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  mainContent: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#790000',
    paddingHorizontal: 16,
    paddingTop: 17,
    paddingBottom: 17,
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 4,
  },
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
  scrollViewContent: {
    flexGrow: 1,

  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  orderNo: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#790000',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  detailText: {
    fontSize: 14,
    color: '#555',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1.5,
  },
  productTable: {
    backgroundColor: '#fff',
    marginBottom: 10,
    width: '100%',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#790000',
    paddingVertical: 10,
    paddingHorizontal: 0,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    width: '100%',
  },
  headerText: {
    color: '#fff',
    fontWeight: 'bold',
    //textAlign: 'center',
    flex: 1,
    marginLeft: 5,
  },
  headerTextEmpty: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 0.2,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    width: '100%',
  },
  productName: {
    flex: 2,
    fontSize: 14,
    marginLeft:10,
  },
  orderedQty: {
    flex: 2,
    textAlign: 'center',
    fontSize: 14,
  },
  delQtyInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    textAlign: 'center',
    height: 35,
    paddingHorizontal: 5,
    fontSize: 14,
  },
  deleteButton: {
    paddingLeft: 10,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  summaryText: {
    fontSize: 16,
    color: '#555',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#790000',
  },
  grandTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#790000',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  approveButton: {
    backgroundColor: '#FAA926',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  buttonApproveText: {
    color: '#790000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonCancelText: {
    color: '#790000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  uploadIcon: {
    width: 35,
    height: 35,
    marginBottom: 8,
    resizeMode: 'contain',
  },
  infoContainer: {
    flexDirection: 'row',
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
    fontSize: 16,
    marginBottom: 2,
    color: '#666',
  },
  locationText: {
    fontSize: 16,
    color: '#666',
    alignItems: 'center',
    flexWrap: 'wrap',
    flex: 1,
  },

  locationText1: {
    fontSize: 14,
    color: '#666',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    flex: 1,
  },
  spinnerContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    alignItems: 'baseline',
    transform: [{ translateX: -20 }],
    zIndex: 20,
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
  cancelButton: {
    borderWidth: 1,
    borderColor: '#790000',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginLeft: 8,
  },
  confirmButtonText: { color: '#4B0E0B', fontWeight: 'bold', fontSize: 16 },
  cancelButtonText: { color: '#4B0E0B', fontWeight: 'bold', fontSize: 16 },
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
  // tableHeader: {
  //   flexDirection: 'row',
  //   backgroundColor: '#400000',
  //   paddingVertical: 10,
  //   paddingHorizontal: 8,
  //   marginTop: 10,
  // },
  headerCell: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  cell: { flex: 1, fontSize: 16, color: '#222' },
  list: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderColor: '#eee',
    paddingHorizontal: 8,
    backgroundColor: '#fff',
  },
  cellText: { flex: 1, fontSize: 14, color: '#222' },
  input: {
    width: 60,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 2,
    textAlign: 'center',
    backgroundColor: '#FFFFFF',
    color: '#222',
    marginRight: 70,
  },
  labelText: {
    fontWeight: 'bold',
    color: '#790000',
    fontSize:18,
  },
});

export default SalesOrderDetailHistory;
