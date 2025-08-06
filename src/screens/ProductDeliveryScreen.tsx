import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert,
  Image,
} from 'react-native';

type Product = {
  id: string;
  name: string;
  invoiceQty: number;
  deliveryQty: string;
};

const initialProducts: Product[] = [
  // { id: '1', name: 'Breads', invoiceQty: 20, deliveryQty: '20' },
  // { id: '2', name: 'Cupcakes', invoiceQty: 15, deliveryQty: '15' },
  // { id: '3', name: 'Biscuit', invoiceQty: 30, deliveryQty: '30' },
  // { id: '4', name: 'Brownies', invoiceQty: 10, deliveryQty: '10' },
  // { id: '5', name: 'Donuts', invoiceQty: 10, deliveryQty: '10' },
  // { id: '6', name: 'Cookies', invoiceQty: 10, deliveryQty: '10' },
  // { id: '7', name: 'Puff Pastry', invoiceQty: 15, deliveryQty: '15' },
  // { id: '8', name: 'Muffins', invoiceQty: 5, deliveryQty: '5' },
];

type Props = {
  navigation?: {
    goBack: () => void;
  };
};

const ProductDeliveryScreen: React.FC<Props> = () => {
    const navigation = useNavigation();
  const [products, setProducts] = useState<Product[]>(initialProducts);

  const handleDeliveryQtyChange = (text: string, id: string) => {
    setProducts(prev =>
      prev.map(product =>
        product.id === id
          ? { ...product, deliveryQty: text.replace(/[^0-9]/g, '') }
          : product
      )
    );
  };

  const handleConfirmOrder = () => {
    // Add your order confirmation logic here
    //Alert.alert('Order Confirmed!');
  };

  const handleCancelOrder = () => {
    // Add your cancel logic here
    //Alert.alert('Order Cancelled!');
    navigation?.goBack && navigation.goBack();
  };

  const renderItem = ({ item, index }: { item: Product; index: number }) => (
    <View
      style={[
        styles.row,
        { backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F5F5F5' }, 
      ]}
    >
      <Text style={styles.rowText}>{item.name}</Text>
      <Text style={[styles.rowText , {marginLeft:70}]}>{item.invoiceQty}</Text>
      <View style={styles.inputCell}>
        <TextInput
          style={styles.input}
          value={item.deliveryQty}
          keyboardType="numeric"
          onChangeText={text => handleDeliveryQtyChange(text, item.id)}
          maxLength={3}
          editable={false}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Product Delivery</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.cell, styles.headerCell]}>PRODUCT{'\n'}NAME</Text>
        <Text style={[styles.cell, styles.headerCell ,{marginLeft:50}]}>INVOICE{'\n'}QUANTITY</Text>
        <Text style={[styles.cell, styles.headerCell]}>     DELIVERY{'\n'}     QTY</Text>
      </View>

      {/* Product List */}
      <View style={{ flex: 1 }}>
    <FlatList
      data={products}
      renderItem={renderItem}
      keyExtractor={item => item.id}
    />
  </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.confirmButton} onPress={handleConfirmOrder}>
          <Text style={styles.confirmButtonText}>Confirm Order</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancelOrder}>
          <Text style={styles.cancelButtonText}>Cancel Order</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ProductDeliveryScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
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
    paddingVertical: 14,
    paddingHorizontal: 10,
    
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
  cell: { flex: 1, fontSize: 18, color: '#222' },
  rowText: { flex: 1, fontSize: 16, color: '#222' },
  inputCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    width: 60,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 6,
    textAlign: 'center',
    backgroundColor: '#FFFFFF',
    color: '#222',
    fontSize:16,
  },
  list: { flexGrow: 0 },
  buttonContainer: { padding: 16 , backgroundColor:'#FFFFFF' },
  confirmButton: {
    backgroundColor: '#FAA926',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  confirmButtonText: { color: '#4b0E0B', fontWeight: 'bold', fontSize: 16 },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#790000',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: { color: '#4b0E0B', fontWeight: 'bold', fontSize: 16 },
});