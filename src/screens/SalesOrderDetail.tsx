import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, SafeAreaView, ScrollView, FlatList, TextInput, Alert, Platform, PermissionsAndroid, Modal, Button } from 'react-native';
import { BASE_URL } from '../constants/Constants';
import Toast from 'react-native-simple-toast';
import { Spinner } from '@gluestack-ui/themed';
import { formatDate } from '../utils/dateUtils';
import RNBluetoothClassic, {
  BluetoothDevice,
} from '@mickesvensson/react-native-bluetooth-classic';

type Product = {
  id: string;
  name: string;
  price: number;
  orderQty: string;
  taxRate: number;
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

const SalesOrderDetail: React.FC = ({ route }) => {
  const { dataObj } = route.params;
  const navigation = useNavigation();
  const [loading, setLoading] = useState<boolean>(false);
  const [responseMsg, setReponseMsg] = useState('');
  const [salesOrderDetailList, setSalesOrderDetailList] = useState<any[]>([]);
  const [userId, setUserId] = useState('');
  const [saleOrderData, setSaleOrderData] = useState<any[]>([]);

  const [products, setProducts] = useState<Product[]>(initialProducts);

  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<BluetoothDevice | null>(null);
  const [isModalVisible, setModalVisible] = useState(false);
  const [pendingPrint, setPendingPrint] = useState(false);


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
      console.log('user id :', await AsyncStorage.getItem('user_id'));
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
      <Text style={styles.cellText}>{item.product.name}</Text>
      <Text style={[styles.cellText, { textAlign: 'center', marginLeft: 30 }]}>{item.unit_price}</Text>
      <Text style={[styles.cellText, { textAlign: 'center', }]}>{item.product_quantity}</Text>
      <Text style={[styles.cellText, { textAlign: 'center', }]}>{item.product.tax_amount.toFixed(2)}</Text>
      <Text style={[styles.cellText, { textAlign: 'center', }]}>{item.total_amount.toFixed(2)}</Text>
    </View>
  );

  const handleConfirmOrder = () => {
    Alert.alert('Order Confirmed!');
  };

  const handleCancelOrder = () => {
    Alert.alert('Order Cancelled!');
  };

  const salesOrderDetail = async () => {
    // const url = BASE_URL + 'users/5/visits';
    const userID = await AsyncStorage.getItem('user_id');
    const url = `${BASE_URL}sales/${dataObj.id}`;
    const data = {};

    try {
      setLoading(true);
      console.log('@ Store List Request :', url, dataObj.id);
      const response = await getFormData(url, data);

      console.log('@@ Sales Order Detail Response :', response);
      console.log('@@ Sales Order Detail Response Details :', response.data.details);
      if (response.status.toLowerCase() === 'success') {
        const data = response.data;
        const salesData = data.sale;
        setSaleOrderData(salesData);
        setSalesOrderDetailList(salesData.details);
        console.log('@@ customer_name :', salesData.customer_name);
        console.log('@@ details :', salesData.details);
        console.log('@@salesData :', salesData.salesData);
        // const customerData = data.map((visit) => visit.customer);
        // console.log('Store List Response customerData:', customerData);
        // setSalesOrderDetailList(customerData);
        // setReponseMsg(response.message);
        // console.log('photo :', customerData.photo);
      } else {
        setSalesOrderDetailList([]);
        Toast.show(response.message, Toast.LONG);
        setReponseMsg(response.message);
      }
    } catch (error) {
      Toast.show("Error : " + error, Toast.LONG);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkModule();
    requestPermissions();
  }, []);


  const checkModule = () => {
    if (!RNBluetoothClassic) {
      Alert.alert('Error', 'Bluetooth module not loaded. Check native module setup.');
      console.error('RNBluetoothClassic is null');
    }
  };

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);

        const denied = Object.values(granted).some(
          (status) => status !== PermissionsAndroid.RESULTS.GRANTED
        );
        if (denied) {
          Alert.alert('Permission Denied', 'Bluetooth permissions are required.');
        }
      } catch (error) {
        console.error('Permission Error:', error);
      }
    }
  };

  const scanDevices = async () => {
    try {
      const bonded = await RNBluetoothClassic.getBondedDevices();
      setDevices(bonded);
    } catch (error: any) {
      console.log('Scan Error:', error);
      Alert.alert('Scan Failed', error.message || 'Unable to retrieve devices');
    }
  };

  const connectToDevice = async (device: BluetoothDevice) => {
    try {
      const connected = await device.connect();
      if (connected) {
        setConnectedDevice(device);
        setModalVisible(false);
        Alert.alert('Connected', `Connected to ${device.name}`);

        if (pendingPrint) {
          setPendingPrint(false);
          await sendPrintData(device);
        }
      }
    } catch (error: any) {
      console.log('Connection Error:', error);
      Alert.alert('Connection Failed', error.message || 'Failed to connect');
    }
  };

  const sendPrintData = async (device: BluetoothDevice) => {
    try {
      const formattedDate = saleOrderData?.sale_date ? formatDate(saleOrderData.sale_date) : '';
      const invoiceNo = saleOrderData?.reference_no || '';
      const customername = saleOrderData?.customer_name || '';
      const customeraddress = saleOrderData?.customer_address || '';
      const customerLine = customername ? `Customer: ${customername}\n` : '';
      const addressLine = customeraddress ? `          ${customeraddress}\n` : '';
      const status = saleOrderData?.status || '';
      const sale_by = saleOrderData?.sale_by || '';      
      const subtotal = `Rs.${(saleOrderData?.subtotal ?? 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

      const other = `Rs.${(saleOrderData.other ?? 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

      const discount = `Rs.${(saleOrderData.discount ?? 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

      const total_tax = `Rs.${(saleOrderData.total_tax ?? 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

     const grand_total = `Rs.${(saleOrderData.grand_total ?? 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

      const getTaxPercentage = (item: any): string => {
        try {
          const taxInfo = JSON.parse(item.product.tax_information);
          return taxInfo[0]?.tax_field_percentage ?? '0';
        } catch (error) {
          console.error('Invalid tax_information JSON:', error);
          return '0';
        }
      };

      const getLineItemText = (items: Product[]) => {
        const nameSlot = 13;
        const qtySlot = 3;
        const gstSlot = 5;
        const priceSlot = 10;
      
        const lines = items.flatMap(item => {
          const fullName = item.product.name;
          const nameLines: string[] = [];
      
          // Split product name into 13-char chunks
          for (let i = 0; i < fullName.length; i += nameSlot) {
            nameLines.push(fullName.substring(i, i + nameSlot));
          }
      
          // GST
          let gstValue = '0%';
          try {
            const taxInfo = JSON.parse(item.product.tax_information);
            gstValue = `${taxInfo[0]?.tax_field_percentage ?? '0'}%`;
          } catch (err) {
            console.error('Invalid tax_information JSON:', err);
          }
      
          const qty = item.product_quantity.toString().padStart(qtySlot, ' ');
          const gst = gstValue.padStart(gstSlot, ' ');
          const price = `Rs.${item.total_amount.toFixed(2)}`.padStart(priceSlot, ' ');
      
          // Append qty/gst/price only on the last line of the product name
          const resultLines = nameLines.map((line, index) => {
            if (index === nameLines.length - 1) {
              return line.padEnd(nameSlot, ' ') + qty + gst + price;
            } else {
              return line;
            }
          });
      
          return resultLines;
        });
      
        return lines.join('\n');
      };
   

      const getLineItemText_ = (items: Product[]) => {

        

        return items
          .map(item => {
            // 1) Name in 13-char slot, truncated or padded
            const nameSlot = 13;
            let name = item.product.name;
            if (name.length > nameSlot) name = name.substring(0, nameSlot);
            else name = name.padEnd(nameSlot, ' ');
      
            // 2) Qty in a 4-char slot (right-aligned)
            const qtySlot = 3;
            const qty = item.product_quantity.toString().padStart(qtySlot, ' ');
      
            // 3) GST in a 5-char slot (right-aligned)
            const gstSlot = 5;
            let gstValue = '0%'; // default GST
            try {
              const taxInfo = JSON.parse(item.product.tax_information);
              gstValue = `${taxInfo[0]?.tax_field_percentage ?? '0'}%`;
            } catch (err) {
              console.error('Invalid tax_information JSON:', err);
            }

            const gst = gstValue.padStart(gstSlot, ' ');
      
            // 4) Price in a 10-char slot (right-aligned), including "Rs."
            const priceSlot = 10;
            const priceValue = `Rs.${item.total_amount.toFixed(2)}`;
            const price = priceValue.padStart(priceSlot, ' ');
      
            // Combine: exactly 32 chars per line
            return `${name}${qty}${gst}${price}`;
          })
          .join('\n');
      };

        

      

      const billText =
        "        Dainty's Bakery\n" +
        "          Coimbatore\n" +
        "  Mobile No.: +91 9876543216 \n" +
        "    Email: dainty@gmail.com \n" +
        '-------------------------------\n' +
        `Invoice No: ${invoiceNo}\n` +
        `Date: ${formattedDate}\n` +         
        customerLine  +
        addressLine +
        `Sale By: ${sale_by}\n` +
        '-------------------------------\n' +
        'Item          Qty GST   Price\n' +
        '-------------------------------\n' +
        `${getLineItemText(salesOrderDetailList)}\n` +
        // 'Paracetamol      2   ₹40.00\n' +
        // 'Vitamin C        1   ₹25.00\n' +
        // 'Bandage          3   ₹30.00\n' +
        '-------------------------------\n' +
        `         Subtotal: ${subtotal}\n` +
       // `            Other: ${other}\n` +
        `         Discount: ${discount}\n` +
        `       Tax Amount: ${total_tax}\n` +
        '-------------------------------\n' +
        `      Grand Total: ${grand_total}\n` +
        '-------------------------------\n' +
        '           Thank You!\n' +
        '\n\n\n';

      await device.write(billText);
      Alert.alert('Print Success', 'Sample bill printed.');
    } catch (error: any) {
      console.log('Print Error:', error);
      Alert.alert('Print Failed', error.message || 'Write failed');
    }
  };

  const printData = async () => {
    if (connectedDevice) {
      await sendPrintData(connectedDevice);
    } else {
      setPendingPrint(true);
      await scanDevices();
      setModalVisible(true);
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
          <Text style={styles.headerTitle}>Sales Detail</Text>
          <View style={{ width: 32 }} />
        </View>

        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>

          <View style={styles.infoContainer}>
            <View style={styles.infoSection}>

              <View style={styles.customerInfoContainer}>
                <Text style={[styles.infoText, { fontWeight: 'bold', fontSize: 24, color: '#790000', marginTop: 10 }]}>Invoice No : {saleOrderData.reference_no}</Text>
                {/* <Text style={styles.infoText}><Text style={{ fontWeight: 'bold' }}>Order Date: </Text> {saleOrderData.sale_date}</Text>
                <Text style={styles.infoText}><Text style={{ fontWeight: 'bold' }}>Status : </Text> {saleOrderData.status}</Text> */}

                <View style={{ flexDirection: 'row', marginTop: 10 }}>
                  
                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationText}>
                      <Text style={{ fontWeight: 'bold' }}>Invoice Date:{'\n'}</Text>
                      {saleOrderData.sale_date ? formatDate(saleOrderData.sale_date) : ''}
                    </Text>
                  </View>

                  
                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationText1}>
                      <Text style={{ fontWeight: 'bold' }}>Status:{'\n'}</Text>
                      {saleOrderData.status}
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between',  marginTop: 10 }}>
                  <Text style={styles.locationText}>
                    <Text style={{ fontWeight: 'bold' }}>Customer Name:{'\n'}</Text>
                    {saleOrderData.customer_name}
                  </Text>

                  <Text style={styles.locationText1}>
                    <Text style={{ fontWeight: 'bold' }}>Sale By:{'\n'}</Text>
                    {saleOrderData.sale_by}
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
                      {saleOrderData.customer_address}
                    </Text>
                  </View>

                 
                  
                </View>
              </View>
            </View>



          </View>

          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.cell, styles.headerCell]}>PRODUCT NAME</Text>
            <Text style={[styles.cell, styles.headerCell, { textAlign: 'center', marginLeft: 30 }]}>UNIT{'\n'}PRICE</Text>
            <Text style={[styles.cell, styles.headerCell, { textAlign: 'center' }]}>QTY</Text>
            <Text style={[styles.cell, styles.headerCell, { textAlign: 'center' }]}>TAX{'\n'}AMOUNT</Text>
            <Text style={[styles.cell, styles.headerCell, { textAlign: 'center' }]}>TOTAL</Text>
          </View>

          {/* Product List */}
          <FlatList
            data={salesOrderDetailList}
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
                ₹ {(saleOrderData.subtotal ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
              {/* ₹{getTotalPrice(products).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text> */}
            </View>
            {/* <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Other : </Text>
              <Text style={styles.displayValue}>
                ₹ {(saleOrderData.other ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View> */}
            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Discount : </Text>
              <Text style={styles.displayValue}>
                ₹ {(saleOrderData.discount ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Tax Amount : </Text>
              <Text style={styles.displayValue}>
                ₹ {(saleOrderData.total_tax ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
            <View style={styles.totalItem}>
              <Text style={styles.displayLabel}>Grand Total : </Text>
              <Text style={styles.displayValue}>
                ₹ {(saleOrderData.grand_total ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
          </View>

          {/* Buttons */}
          <View style={[styles.buttonRow,{marginBottom:20}]}>
            <TouchableOpacity style={[styles.confirmButton,{marginRight:10}]} onPress={printData}>
              <Text style={styles.confirmButtonText}>Print</Text>
            </TouchableOpacity>
            {/* <TouchableOpacity style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Download</Text>
            </TouchableOpacity> */}
           <TouchableOpacity style={[styles.cancelButton,{marginLeft:10}]} onPress={navigation.goBack}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>

        </View>

         {/* Modal for printer selection */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={{ flex: 1, justifyContent: 'center', backgroundColor: '#000000aa' }}>
          <View style={{ backgroundColor: '#fff', margin: 20, padding: 20, borderRadius: 10,position: 'relative',}}>

          <TouchableOpacity
        onPress={() => setModalVisible(false)}
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          backgroundColor: '#ddd',
          borderRadius: 15,
          width: 30,
          height: 30,
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 10,
        }}
      >
        <Image
    source={require('../assets/images/grey_cancel.png')} // Adjust path if needed
    style={{ width: 25, height: 25, tintColor: '#333' }} // Use tintColor for dark/light theme
    resizeMode="contain"
  />
      </TouchableOpacity>

            <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10,color:'#790000' }}>
              Select a Printer
            </Text>
            <FlatList
              data={devices}
              keyExtractor={(item) => item.address}
              renderItem={({ item }) => (
                <View
                  style={{
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderColor: '#ccc',
                  }}
                >
                  <Text style={{ fontWeight: 'bold' }}>{item.name}</Text>
                  <Text>{item.address}</Text>
                  <View style={{ marginTop: 10 }}>
                    <TouchableOpacity
                      onPress={() => connectToDevice(item)}
                      style={{
                        backgroundColor: '#FAA926', 
                        paddingVertical: 12,
                        paddingHorizontal: 20,
                        borderRadius: 8,
                        alignItems: 'center',
                      }}
                    >
                      <Text
                        style={{
                          color: '#790000', 
                          fontSize: 16,
                          fontWeight: 'bold',
                        }}
                      >
                        Connect & Print
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            />
            {/* <Button title="Cancel" onPress={() => setModalVisible(false)} /> */}
          </View>
        </View>
      </Modal>

      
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
  },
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
  deleteIcon: {
    resizeMode: 'contain',
    width: 30,
    height: 30,
    marginRight: 30,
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
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    flex: 1,
    //marginRight: 8,
  },
  confirmButtonText: { color: '#4B0E0B', fontWeight: 'bold', fontSize: 16 },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#790000',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    flex: 1,
    //marginLeft: 8,
  },
  cancelButtonText: { color: '#4B0E0B', fontWeight: 'bold', fontSize: 16 },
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
});

export default SalesOrderDetail;