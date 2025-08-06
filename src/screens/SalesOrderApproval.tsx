import React, { Fragment, useCallback, useEffect, useState } from 'react';
import { StyleSheet, Image, View, Text, FlatList, Dimensions, Alert, BackHandler, TouchableOpacity, Pressable, Linking, Modal, Platform, ImageBackground, ScrollView } from 'react-native';
import { CommonActions, useFocusEffect, useNavigation } from '@react-navigation/native';
import { BASE_URL } from '../constants/Constants';
import { Spinner } from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-simple-toast';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const screenWidth = Dimensions.get('window').width;


const STORES = [
  {
    id: '14',
    name: 'Sri Bakes',
    orderNo: 'SO-10001',
    orderDate: '16-05-2025',
    image: require('../assets/images/store.png'),
    status: 'Approved',
  },
  {
    id: '2',
    name: 'Pazhamudhir',
    orderNo: 'SO-10002',
    orderDate: '16-05-2025',
    image: require('../assets/images/store.png'),
    status: 'Draft',
  },
  {
    id: '3',
    name: 'Nellai Lala Sweets',
    orderNo: 'SO-10003',
    orderDate: '17-05-2025',
    image: require('../assets/images/store.png'),
    status: 'Approved',
  },
  {
    id: '4',
    name: 'Modern Bakes',
    orderNo: 'SO-10004',
    orderDate: '17-05-2025',
    image: require('../assets/images/store.png'),
    status: 'Approved',
  },
  {
    id: '5',
    name: 'Cake Kafe',
    orderNo: 'SO-10005',
    orderDate: '17-05-2025',
    image: require('../assets/images/store.png'),
    status: 'Approved',
  }
];

const SalesOrderApproval: React.FC = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState<boolean>(false);
  const [responseMsg, setReponseMsg] = useState('');

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  const init = async () => {
    try {
      console.log('init call');
      customerOrderData();
    } catch (error) {
      console.error('Error fetching data:', error);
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

  const customerOrderData = async () => {
    // const url = BASE_URL + 'users/5/visits';
    const userID = await AsyncStorage.getItem('user_id');
    const url = `${BASE_URL}customer-orders/filter`;
    const data = {
      "company_master_id": 2, // TODO
      "order_state": 3
    };

    try {
      setLoading(true);
      console.log('@ Customer Order Approval Request :', url, data);
      const response = await postFormData(url, data);

      if (response.status.toLowerCase() === 'success') {
       console.log('@@ Customer Order Approval Response :', response.data);
       console.log('@@ Customer Order Approval Response :', response.data.details);
       console.log('@@ Customer Order Approval Response :', response.data.customer);
      } else {
        
        Toast.show(response.message, Toast.LONG);
        setReponseMsg(response.message);
      }
    } catch (error) {
      Toast.show("Error : " + error, Toast.LONG);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: any) => (
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('SalesOrderApprovalDetail', { item })}>
      <Image source={item.image} style={styles.storeImage} />
      <View style={styles.infoContainer}>
        <Text style={styles.storeName}>{item.name}</Text>
        <View style={styles.locationRow}>
          <Text style={styles.locationText}>
            <Text style={{ fontWeight: 'bold' }}>Order No : </Text>
            {item.orderNo}
          </Text>
          <View style={{ flexDirection: 'row' }}>
            <Text style={styles.locationText}>
              <Text style={{ fontWeight: 'bold' }}>Order Date : </Text>
              {item.orderDate}
            </Text>
          </View>
          <Text style={styles.statusText}>
            {item.status}
          </Text>
        </View>
      </View>
      <Image source={require('../assets/images/arrow_right.png')} style={styles.arrowIcon} />
    </TouchableOpacity>
  );

  return (
    <Fragment>
      <SafeAreaView
        edges={['top']}
        style={{ flex: 0, backgroundColor: '#790000' }}
      />
      <View style={styles.container}>
        <View style={[styles.topSection]}>
        </View>
        <View style={[styles.middleSection]}>
        </View>
        {loading && (
          <View style={styles.spinnerContainer}>
            <Spinner
              size={Platform.OS == 'android' ? 50 : "large"}
              color="#FAA926"
            />
          </View>
        )}
      </View>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Sales Order</Text>
          <View style={{ width: 32 }} />
        </View>
        <View style={styles.body}>
          <FlatList
            data={STORES}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </SafeAreaView>
    </Fragment>
  );
};

const styles = StyleSheet.create({
  container: {

    backgroundColor: '#790000',
  },
  topSection: {
    flex: 0.15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  middleSection: {
    flex: 0.23,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    color: '#FFFFFF',
  },
  spinnerContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    alignItems: 'baseline',
    transform: [{ translateX: -20 }],
    zIndex: 20,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#790000',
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
  body: {
    flex: 1,
    backgroundColor: '#EEEEEE',

    paddingTop: 24,
    paddingHorizontal: 16,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#790000',
    marginBottom: 10,
  },
  listContent: {
    paddingBottom: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  storeImage: {
    width: 54,
    height: 54,
    borderRadius: 12,
    marginRight: 12,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  storeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#790000',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'column',

  },
  locationIcon: {
    marginRight: 2,
    tintColor: '#F5A623',
  },
  locationText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 3,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 13,
    color: '#790000',
    alignItems: 'center',
    fontWeight: 'bold',
    alignSelf: 'flex-end',
  },
  arrowIcon: {
    width: 20,
    height: 20,
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    right: 20,
    bottom: 20,
    backgroundColor: '#790000',
    borderRadius: 28,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  fabIcon: {
    fontSize: 40,
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
    marginLeft: 5,
    marginRight: 5,
  },
});

export default SalesOrderApproval;
