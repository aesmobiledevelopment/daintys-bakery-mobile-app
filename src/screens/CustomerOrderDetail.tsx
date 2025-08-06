import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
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
import axios, { isAxiosError } from 'axios';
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

// Define the type for the route params
interface CustomerOrderDetailRouteParams {
  customerOrderList: any;
}

// If you have a navigation param list, you can use it here. For now, using any.
// type RootStackParamList = { CustomerOrderDetail: CustomerOrderDetailRouteParams };

const CustomerOrderDetail: React.FC = () => {
  const route = useRoute<RouteProp<Record<string, CustomerOrderDetailRouteParams>, string>>();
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

  const handleApproveOrder_old = async () => {
    try {
      // Validate if there are any items in the list
      if (customerOrderDetailList.length === 0) {
        Toast.show('No product items to approve', Toast.LONG);
        return;
      }

      // Prepare the order data
      const orderItems = customerOrderDetailList.map(item => ({
        id: item.product_id,
        delivery_quantity: item.delivery_quantity || '0'
      }));

      // Validate delivery quantities
      const invalidItems = orderItems.filter(item =>
        !item.delivery_quantity ||
        parseInt(item.delivery_quantity) <= 0
      );

      if (invalidItems.length > 0) {
        Toast.show('Please ensure that valid delivery quantities are entered for all product items.', Toast.LONG);
        return;
      }

      //setLoading(true);

      // const url = `${BASE_URL}customer-orders/${customerOrderList.id}/approve`;
      // const data = {
      //   order_id: orderData.id,
      //   order_state: 1,//Approve
      //   updated_by: userId,
      //   orderItems: orderItems
      // };
      // console.log('approval order items : ', data);
      // const response = await axios.post(url, {
      //   order_items: orderItems
      // }, {
      //   headers: {
      //     'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737'
      //   }
      // });

      // if (response.data.status.toLowerCase() === 'success') {
      //   Toast.show('Order approved successfully', Toast.LONG);
      //   navigation.goBack();
      // } else {
      //   Toast.show(response.data.message || 'Failed to approve order', Toast.LONG);
      // }
    } catch (error: any) {
      console.error('Error approving order:', error);
      Toast.show('Error approving order: ' + error.message, Toast.LONG);
    } finally {
      setLoading(false);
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

  const handleApproveOrder = async () => {
    setLoading(true);
    let msg = '';
    let succMsg = '';
    try {
      // Validate if there are any items in the list

      const today = new Date();
      const formattedDate = today.toISOString().split('T')[0];

      let companyMasterId = await AsyncStorage.getItem('company_id') || '';

      if (customerOrderDetailList.length === 0) {
        Toast.show('No product items to approve', Toast.LONG);
        return;
      }

      // Prepare the order data
      const orderItems = customerOrderDetailList.map(item => {
        const qty = parseFloat(item.delivery_quantity) || 0;
        const price = item.sale_price || (item.product?.sale_price ?? 0);

        const subTotal = Math.round((price * qty) * 100 ) / 100;
        const cost = Math.round((price * qty) * 100 ) / 100;

        return {
          // product_id: item.product_id,
          // unit_price: price.toFixed(2),
          // quantity: qty,
          // sub_total: subTotal,
          // cost: cost,
          // Profit: 0,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: price,
          discount_percent: item.discount_percent,
          sub_total: subTotal,
          cost: cost,
          profit: item.product?.profit_margin,
          delivery_date_product: item.delivery_date,
          status: item.production_status,
          delivered_qty: qty
        };
      });

      // Validate delivery quantities
      const invalidItems = orderItems.filter(item =>
        !item.quantity ||
        parseInt(item.quantity.toString()) <= 0
      );

      if (invalidItems.length > 0) {
        Toast.show('Please ensure that valid delivery quantities are entered for all product items.', Toast.LONG);
        return;
      }

      // const payload = {
      //   customer_id: orderData.customer_id,
      //   company_master_id: companyMasterId,
      //   created_by: userId,
      //   order_type: "Online",
      //   delivery_date: formattedDate,
      //   total_product: orderItems.length,
      //   total_amount: calculateTotals().subTotal.toLocaleString("en-IN", {
      //     minimumFractionDigits: 2,
      //     maximumFractionDigits: 2,
      //   }),
      //   total_cost: calculateTotals().subTotal.toLocaleString("en-IN", {
      //     minimumFractionDigits: 2,
      //     maximumFractionDigits: 2,
      //   }),
      //   total_profit: 0,
      //   order_state: 1,
      //   products: orderItems,
      // };

      const data = {
        reference_no: orderData.reference_no,
        customer_id: orderData.customer_id,
        order_type: orderData.order_type,
        delivery_date: orderData.delivery_date,
        delivery_address: orderData.delivery_address,
        // total_subtotal: calculateTotals().subTotal.toLocaleString("en-IN", {
        //   minimumFractionDigits: 2,
        //   maximumFractionDigits: 2,
        // }),
        // total_cost: calculateTotals().subTotal.toLocaleString("en-IN", {
        //   minimumFractionDigits: 2,
        //   maximumFractionDigits: 2,
        // }),
        total_subtotal: Math.round(calculateTotals().subTotal * 100) /100,
        total_cost: Math.round(calculateTotals().subTotal * 100) / 100,
        total_profit: orderData.total_profit,
        quotation_note: orderData.quotation_note,
        internal_note: orderData.internal_note,
        company_master_id: companyMasterId,
        order_state: 1,
        updated_by: userId,
        product: orderItems,
        // invoice_type: ["", ""],
        // invoice_amount: [, ],
        // invoice_date: ["", ""],
        // invoice_paid: [1000, 1500],
        // invoice_due: [1000, 1500],
        // invoice_order_due: [2500, 2500],
        // delivaries_date: ["2025-06-21", "2025-06-22"],
        // delivaries_product: [101, 102],
        // delivaries_quantity: [10, 5],
        // delivaries_note: ["Fragile item", "Express"],
        // delivaries_status: ["Pending", "Scheduled"]
      };

      console.log('customer order approval request : ', data);
      const url = `${BASE_URL}customer-orderstodo`; //TODO
      const response = await postJsonData(url, data);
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

  const handleCancelOrder = async () => {
    try {
      setLoading(true);
      let msg = '';
      let succMsg = '';

      const url = `${BASE_URL}customer-orders/update-order-status`;
      const data = {
        order_id: orderData.id,
        order_state: 2,//Cancel TODO
        updated_by: userId
      };
      console.log('approval order items : ', data);
      const response = await axios.post(url, {
        order_items: data
      }, {
        headers: {
          'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737',
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        }
      });

      console.log(' cancel response : ', response);

      // if (response.status.toLowerCase() === 'success') {

      //   succMsg = 'success';
      //   setIsSuccess(true);
      //   setAlertTitle('Success');
      //   msg = response.message;
      // } else {
      //   Toast.show(response.data.message || 'Failed to approve order', Toast.LONG);
      // }
    } catch (error: any) {
      Toast.show('Error : ' + error.message, Toast.LONG);
    } finally {
      setLoading(false);
      // setAlertMsg(msg);
      // if (succMsg === 'success') {
      //   setDialogSuccessVisible(true);
      // } else {
      //   setAlertVisible(true);
      // }
    }
  }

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
        //console.log('Full response data:', data);

        setOrderData(data.order);

        // Transform the order details to include delivery_quantity
        const transformedOrderDetails = data.order_details.map((item: any) => {
          //console.log('Processing order detail item:', item);
          return {
            ...item,
            delivery_quantity: item.quantity
          };
        });

        //console.log('Transformed order details:', transformedOrderDetails);
        setCustomerOrderDetailList(transformedOrderDetails);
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
      <View style={styles.productRow}>
        <Text style={styles.productName}>{item.product?.name} (₹{item.product?.sale_price})</Text>
        <Text style={styles.orderedQty}>{item.quantity}</Text>
        <TextInput
          style={[styles.delQtyInput, { color: 'black' }]}
          keyboardType="numeric"
          value={item.delivery_quantity?.toString() || ''}
          onChangeText={(text) => handleDelQtyChange(text, item.id)}
        />
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteProduct(item.id)}
        >
          <Image
            source={require('../assets/images/image_delete.png')}
            style={styles.uploadIcon}
          />
        </TouchableOpacity>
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

  // Utility function to calculate sub total and total cost
  const calculateTotals = () => {
    let subTotal = 0;
    let totalCost = 0;
    customerOrderDetailList.forEach(item => {
      const qty = parseFloat(item.delivery_quantity) || 0;
      const price = item.product?.sale_price || 0;
      // If you have a cost price, use it here. For now, using sale_price for both.
      const cost = item.product?.unit_price || price;
      subTotal += qty * price;
      totalCost += qty * cost;
    });
    return { subTotal, totalCost };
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

      <View style={styles.mainContent}>
        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          <View style={styles.infoContainer}>
            <View style={styles.infoSection}>
              <View style={styles.customerInfoContainer}>
                <Text style={[styles.infoText, { fontWeight: 'bold', fontSize: 20, color: '#790000', marginTop: 10 }]}>Sale Order No : {orderData.reference_no}</Text>
                <View style={{ flexDirection: 'row', marginTop: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationText}>
                      <Text style={{ fontWeight: 'bold' }}>Sale Date:{'\n'}</Text>
                      {orderData.delivery_date ? formatDate(orderData.delivery_date) : ''}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationText1}>
                      <Text style={{ fontWeight: 'bold' }}>Status:{'\n'}</Text>
                      {/* {orderData.order_status} */}
                      {salesStatusList.find(status => status.id === orderData.order_status)?.name ?? ''}
                    </Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                  <Text style={styles.locationText}>
                    <Text style={{ fontWeight: 'bold' }}>Customer Name:{'\n'}</Text>
                    {customerOrderList.customer.name}
                  </Text>
                  <Text style={styles.locationText1}>
                    <Text style={{ fontWeight: 'bold' }}>Sale By:{'\n'}</Text>
                    {orderData.updated_by}
                  </Text>
                </View>
              </View>
            </View>

            <View style={[styles.infoSection, { marginBottom: 10 }]}>
              <View style={styles.customerInfoContainer}>
                <View style={{ flexDirection: 'row', marginTop: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationText}>
                      <Text style={{ fontWeight: 'bold' }}>Customer Address:{'\n'}</Text>
                      {customerOrderList.customer.address}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.productTable}>
            <View style={styles.tableHeader}>
              <Text style={styles.headerText}>PRODUCT NAME</Text>
              <Text style={styles.headerText}>ORDERED QTY</Text>
              <Text style={[styles.headerText, { marginRight: 10 }]}>DEL. QTY</Text>
              <Text style={styles.headerTextEmpty}></Text>
            </View>
            <FlatList
              data={customerOrderDetailList}
              renderItem={renderProductItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </View>
        </ScrollView>

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          {/* Total Price */}
          <View style={styles.totalRow}>
            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Sub Total : </Text>
              <Text style={styles.displayValue}>
                ₹ {calculateTotals().subTotal.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>

            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Total Cost : </Text>
              <Text style={styles.displayValue}>
                ₹ {calculateTotals().totalCost.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.approveButton}
              onPress={handleApproveOrder}
            >
              <Text style={styles.buttonApproveText}>Approve Order</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelOrder}>
              <Text style={styles.buttonCancelText}>Cancel Order</Text>
            </TouchableOpacity>
          </View>

        </View>

        {/* <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.approveButton}
            onPress={handleApproveOrder}
          >
            <Text style={styles.buttonApproveText}>Approve Order</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancelOrder}>
            <Text style={styles.buttonCancelText}>Cancel Order</Text>
          </TouchableOpacity>
        </View> */}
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
    textAlign: 'center',
    flex: 1,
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
  },
  orderedQty: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    marginRight: 30,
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
  cancelButton: {
    backgroundColor: '#fff',
    borderColor: '#790000',
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    flex: 1,
    marginLeft: 10,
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
});

export default CustomerOrderDetail;
