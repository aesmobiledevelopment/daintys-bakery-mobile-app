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


const ProductsInHand: React.FC = ({ route }) => {
  const { totalInhandStocks } = route?.params || { totalInhandStocks: [] };
  const navigation = useNavigation();
  //const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [responseMsg, setReponseMsg] = useState('');
  const [userId, setUserId] = useState('');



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
      // Fetch profile id and token from AsyncStorage
      // const storedStocks = await AsyncStorage.getItem('total_inhand_stocks');
      // const totalInhandStocks = storedStocks ? JSON.parse(storedStocks) : [];
      // console.log('@@ totalInhandStocks:', totalInhandStocks);
      // store_discount = Number(await AsyncStorage.getItem('store_discount')) || 0;

      const userId = await AsyncStorage.getItem('user_id');
      setUserId(userId);

      //setProducts(totalInhandStocks);
      //console.log('totalInhandStocks',totalInhandStocks.length);

    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const renderItem = ({ item, index }: { item: Product; index: number }) => (
    <View
      style={[
        styles.row,
        { backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F5F5F5' },
      ]}>
      <Text style={styles.cellText}>{item.name}</Text>
      <Text style={[styles.cellText, { textAlign: 'center' }]}>{item.inhand_stock}</Text>

      <Text style={[styles.cellText, { textAlign: 'center', color: '#B30000', fontWeight: 'bold' }]}>
        ₹ {item.sale_price.toFixed(2)}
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
        <Text style={styles.headerTitle}>In-Hand Products</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.cell, styles.headerCell]}>PRODUCT{'\n'}NAME</Text>
        <Text style={[styles.cell, styles.headerCell, { textAlign: 'center' }]}>IN-HAND{'\n'}STOCK</Text>

        <Text style={[styles.cell, styles.headerCell, { textAlign: 'center' }]}>PRODUCT{'\n'}PRICE</Text>
      </View>

      {/* Product List */}
      <FlatList
        data={totalInhandStocks}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        style={styles.list}
        ListEmptyComponent={
          <Text style={{ textAlign: 'center', marginTop: '70%', color: 'gray' }}>
            No in-hand stock products available.
          </Text>
        }
      />


      {loading && (
        <View style={styles.spinnerContainer}>
          <Spinner
            size={Platform.OS == 'android' ? 50 : "large"}
            color="#FAA926"
          />
        </View>
      )}

    </SafeAreaView>
  );
};

export default ProductsInHand;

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