import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, SafeAreaView, ScrollView, FlatList, TextInput, Alert } from 'react-native';
import { BASE_URL, IMAGE_URL, QRCODE_URL } from '../constants/Constants';
import Toast from 'react-native-simple-toast';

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

const PackingEntryDetail: React.FC = ({ route }) => {

  const product = {
    referenceNo: 'PK-020725-1',
    manufactureCode: 'MP-00015',
    productCode: 'FP-00008',
    productName: 'Choco Dessert',
    batchNo: 'BN-020725-1',
    availableQty: 50,
    packagedQty: 25,
    addedBy: 'Admin',
    packedQty: 5.0,
  };
  const { pakagedetails } = route.params;
  const navigation = useNavigation();
  const [loading, setLoading] = useState<boolean>(false);
  const [responseMsg, setReponseMsg] = useState('');
  const [purchaseOrderDetailList, setPurchaseOrderDetailList] = useState<any[]>([]);
  const [userId, setUserId] = useState('');
  const [purchaseOrderData, setPurchaseOrderData] = useState<any[]>([]);
  const [packingDetails, setPackingDetails] = useState({});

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

  // const renderItem = ({ item, index }: { item: Product; index: number }) => (
  //   <View style={[
  //     styles.row,
  //     { backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F5F5F5' },
  //   ]}>
  //     <Text style={styles.cellText}>{item.product.name}</Text>
  //     <Text style={[styles.cellText, { textAlign: 'center', marginLeft: 30 }]}>{item.unit_price}</Text>
  //     <Text style={[styles.cellText, { textAlign: 'center', }]}>{item.product_quantity}</Text>
  //     <Text style={[styles.cellText, { textAlign: 'center', }]}>%</Text>
  //     <Text style={[styles.cellText, { textAlign: 'center', }]}>{item.total_amount}</Text>
  //   </View>
  // );

  const handleConfirmOrder = () => {
    //Alert.alert('Order Confirmed!');
  };

  const handleCancelOrder = () => {
    //Alert.alert('Order Cancelled!');
  };

  const salesOrderDetail = async () => {
    // const url = BASE_URL + 'users/5/visits';
    const userID = await AsyncStorage.getItem('user_id');
    const url = `${BASE_URL}get-packages/${pakagedetails.id}`;
    const data = {};

    try {
      setLoading(true);
      console.log('Store List Request :', url, pakagedetails.id);
      const response = await getFormData(url, data);

      console.log('@@ Detail Response :', response);
      if (response.status.toLowerCase() === 'success') {
        const data = response.data;
        setPackingDetails(data)
        //${BASE_URL}${packingDetails.qr_code_path}
        console.log(`QR Code URL: ${QRCODE_URL}${packingDetails.qr_code_path}`);
      } else {
        setPurchaseOrderDetailList([]);
        Toast.show(response.message, Toast.LONG);
        setReponseMsg(response.message);
      }
    } catch (error) {
      Toast.show("Error : " + error, Toast.LONG);
    } finally {
      setLoading(false);
    }
  };

  const DetailRow = ({ label, value }) => (
    <View style={styles.detailRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Packing Detail</Text>
          <View style={{ width: 32 }} />
        </View>

        <ScrollView contentContainerStyle={styles.container_new}>

      <DetailRow label="Package Code" value={packingDetails.package_code} />
      <DetailRow label="Manufacture Code" value={packingDetails.manufacture_code} />
      <DetailRow label="Batch No." value={packingDetails.batch_no} />
      <DetailRow label="Product Code" value={packingDetails.product_code} />
      <DetailRow label="Product Name" value={packingDetails.product_name} />      
      <DetailRow label="Available Quantity" value={packingDetails.available_qty} />
      <DetailRow label="Alloted Quantity" value={packingDetails.alloted_qty} />      
      <DetailRow label="Packaged Quantity" value={packingDetails.packaged_quantity} />
      <DetailRow label="Added By" value={packingDetails.packaged_by_name} />
      <View style={styles.qrContainer}>
          <Text style={styles.qrLabel}>QR Code</Text>
          <Image source={{ uri: `${QRCODE_URL}${packingDetails.qr_code_path}` }} style={styles.qrImage} />
        </View>
      
    </ScrollView>

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          

          {/* Buttons */}
          <View style={styles.buttonRow}>
            {/* <TouchableOpacity style={styles.confirmButton}>
              <Text style={styles.confirmButtonText}>Approve</Text>
            </TouchableOpacity> */}
            <TouchableOpacity style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Back</Text>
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
    marginRight: 8,
  },
  confirmButtonText: { color: '#4B0E0B', fontWeight: 'bold', fontSize: 16 },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#790000',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    flex: 1,
    marginLeft: 8,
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
    backgroundColor:'#FFFFFF',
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

  container_new: {
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    borderBottomWidth: 0.5,
    borderColor: '#ccc',
    paddingBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
  },
  value: {
    fontSize: 16,
    color: '#000',
  },
  qrContainer: {
    marginTop: 10,
    alignItems: 'center',
  },
  qrLabel: {
    fontSize: 16,
    marginBottom: 10,
  },
  qrImage: {
    width: 150,
    height: 150,
  },
});

export default PackingEntryDetail;