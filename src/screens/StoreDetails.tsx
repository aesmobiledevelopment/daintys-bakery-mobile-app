import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, SafeAreaView, ScrollView, Alert } from 'react-native';
import Toast from 'react-native-simple-toast';
import { BASE_URL } from '../constants/Constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const StoreDetails: React.FC = ({ route }) => {
  const { item } = route.params;
  const navigation = useNavigation();

  const [loading, setLoading] = useState<boolean>(false);
  const [responseMsg, setReponseMsg] = useState('');
  const [storesDataDetails, setStoresDataDetails] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  const init = async () => {
    try {
      storeDetails();
      console.log('detail photos :', item.photo);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleAddSales = () => {
    console.log('customer id :',item.id);
    const customerId = item.id;
    navigation.navigate('AddSalesOption',{customerId});
  };

  const handleProductDelivery = () => {
    const customerId = item.id;
     navigation.navigate('CustomerDeliveryList', {customerId});
    //Toast.show('We will get back shortly',Toast.LONG);
  };

  const handleProductReturn = () => {
    // navigation.navigate('ProductReturn');
    Toast.show('We will get back shortly',Toast.LONG);
  };

  const handlePaymentCollection = () => {
    navigation.navigate('PaymentCollection', { storesDataDetails });
  };

  const getFormData = async (url: string, data: any): Promise<any> => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      formData.append(key, data[key]);
    });
    try {
      const response = await axios.get(url, {
        headers: {
          'Accept': 'application/json',
          'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737'
        },
      })
      return response.data;
    } catch (error) {
      console.error('Error response:', error);
      throw error;
    }
  };

  const postFormData = async (url: string, data: any): Promise<any> => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      formData.append(key, data[key]);
    });
    try {
      const response = await axios.post(url, {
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

  const storeDetails = async () => {
    const url = `${BASE_URL}customers/${item.id}`;
    const data = {

    };

    try {
      setLoading(true);
      console.log('Store Detail Request :', url);
      const response = await getFormData(url, data);

      console.log('Store Detail Response Status :', response.status);
      if (response.status.toLowerCase() === 'success') {
        console.log('Store Detail Response data :', response.data);
        const data = response.data;
        setStoresDataDetails(data);
        // await AsyncStorage.setItem('store_discount', String(Number(response.data.customer.discount)));
        const discount = Number(response?.data?.customer?.discount ?? 0);
        await AsyncStorage.setItem('store_discount', String(discount));
        setReponseMsg(response.status);
      } else {
        setStoresDataDetails([]);
        Toast.show(response.message, Toast.LONG);
        setReponseMsg(response.status);
      }
    } catch (error) {
      //console.error('Error :', );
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
          <Text style={styles.headerTitle}>Stores</Text>
          <View style={{ width: 32 }} />
        </View>

        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.storeName}>{item.name}</Text>
            <View style={styles.addressRow}>
              <Image source={require('../assets/images/filled_location.png')} style={styles.locationIcon} />
              <Text style={styles.addressText}>{item.address}</Text>
            </View>
            {/* <Image source={item.image} style={styles.storeImage} /> */}
            <Image source={{ uri: item.photo }} style={styles.storeImage} />
          </View>

          {/* Actions */}
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={[styles.actionBox, { backgroundColor: '#FAA926' }]} onPress={(handleAddSales)}>
              <Image source={require('../assets/images/add_sale_icon.png')} style={styles.actionIcon} />
              <Text style={styles.actionText}>Add Sale</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBox, { backgroundColor: '#790000' }]} onPress={(handleProductDelivery)}>
              <Image source={require('../assets/images/product_delivery_icon.png')} style={styles.actionIcon} />
              <Text style={[styles.actionText]}>Product Delivery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBox, { backgroundColor: '#FE562F' }]} onPress={(handleProductReturn)}>
              <Image source={require('../assets/images/product_return_icon.png')} style={styles.actionIcon} />
              <Text style={styles.actionText}>Product Return</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBox, { backgroundColor: '#FAA926' }]} onPress={(handlePaymentCollection)}>
              <Image source={require('../assets/images/payment_collection_icon.png')} style={styles.actionIcon} />
              <Text style={styles.actionText}>Payment Collection</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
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
  storeName:
  {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#790000',
    marginBottom: 8
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  locationIcon:
  {
    marginRight: 6
  },
  addressText:
  {
    color: '#333',
    fontSize: 14,
    flex: 1
  },
  storeImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    marginTop: 8,
    resizeMode: 'cover',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 8,
  },
  actionBox: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: 14,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  actionIcon: { marginBottom: 8, },
  actionText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16, textAlign: 'center' },
});

export default StoreDetails;