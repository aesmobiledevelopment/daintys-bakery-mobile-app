import React, { Fragment, useCallback, useEffect, useState } from 'react';
import { StyleSheet, Image, View, Text, FlatList, Dimensions, Alert, BackHandler, TouchableOpacity, Pressable, Linking, Modal, Platform, ImageBackground, ScrollView } from 'react-native';
import { CommonActions, useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { BASE_URL } from '../constants/Constants';
import { Spinner } from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-simple-toast';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatDate } from '../utils/dateUtils';

const screenWidth = Dimensions.get('window').width;

const CustomerDeliveryList: React.FC = ({ route }) => {

  const { customerId } = route.params;

  const navigation = useNavigation();
  const [loading, setLoading] = useState<boolean>(false);
  const [customerOrderList, setCustomerOrderList] = useState<any[]>([]);
  const [responseMsg, setReponseMsg] = useState('');
  const [salesStatusList, setSalesStatusList] = useState<any[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string | null>('0');

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  const init = async () => {
    try {
      const statusdata = await AsyncStorage.getItem('sales_status_list');
      if (statusdata) {
          setSalesStatusList(JSON.parse(statusdata));
        }
      CustomerOrderDataList();
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    if(salesStatusList){
      setSalesStatusList(salesStatusList);
      console.log('salesStatusList : ',salesStatusList);
    }
  },[salesStatusList]);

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

  const postFormData = async (url: string, data: any): Promise<any> => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      formData.append(key, data[key]);
    });
    try {
      const response = await axios.post(url, data, {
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

  const CustomerOrderDataList = async () => {
    let companyMasterId = await AsyncStorage.getItem('company_id') || '';
    const userID = await AsyncStorage.getItem('user_id');
    const url = `${BASE_URL}customer-orders/filter`;
    console.log("@@ CUSTOMER ID  ",customerId)
    const data = {
      "company_master_id": companyMasterId,
      "order_state": 5,
      "customer_id":customerId
    };

    try {
      setLoading(true);
      console.log('customer order filter :', url, data);
      const response = await postFormData(url, data);
      console.log('Delivery Response :', response);

      console.log('Customer order filter Response Status :', response.status);
      if (response.status.toLowerCase() === 'success') {
        const data = response.data;
        setCustomerOrderList(data);
        setReponseMsg(response.message);
      } else {
        setCustomerOrderList([]);
        Toast.show(response.message, Toast.LONG);
        setReponseMsg(response.message);
      }
    } catch (error) {
      Toast.show("Error : " + error, Toast.LONG);
    } finally {
      setLoading(false);
    }
  };

  // Filtered list based on selected status
  const filteredOrderList = selectedStatus === '0'
    ? customerOrderList
    : customerOrderList.filter(order => order.order_state === selectedStatus);

  const renderItem = ({ item }: any) => (
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('CustomerDeliveryOrderDetail', { customerOrderList: item })}>
      {/* <Image source={item.image} style={styles.storeImage} /> */}
      <View style={styles.infoContainer}>
        <Text style={styles.storeName}>Order No : {item.reference_no}</Text>
        <View style={[styles.locationRow, { marginTop: 5 }]}>
          <Text style={styles.locationText}>
            <Text style={{ fontWeight: 'bold', fontSize: 16, }}>Grand Total : </Text>
            ₹ {item.total_cost.toFixed(2)}
          </Text>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 }}>
            <Text style={styles.locationText}>
              <Text style={{ fontWeight: 'bold' }}>Order Date: </Text>
              {formatDate(item.delivery_date)}
            </Text>

            <Text style={styles.locationText1}>
              <Text style={{ fontWeight: 'bold' }}>Status: </Text>
              {/* {item.order_status} for name */}
              {salesStatusList.find(status => status.id === item.order_state)?.name ?? ''}
            </Text>
          </View>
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
          <Text style={styles.headerTitle}>Customer Delivery List</Text>
          <View style={{ width: 32 }} />
        </View>
        {/* Filter Buttons Row */}
        {/* <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={{paddingHorizontal: 8, paddingVertical: 8}}>
          <TouchableOpacity
            style={[styles.filterButton, selectedStatus === '0' && styles.filterButtonActive]}
            onPress={() => setSelectedStatus('0')}
          >
            <Text style={[styles.filterButtonText, selectedStatus === '0' && styles.filterButtonTextActive,{ paddingVertical: 4, paddingHorizontal: 8 }]}>All</Text>
          </TouchableOpacity>
          {salesStatusList.map((status: any) => (
            <TouchableOpacity
              key={status.id}
              style={[styles.filterButton, selectedStatus === status.id && styles.filterButtonActive]}
              onPress={() => setSelectedStatus(status.id)}
            >
              <Text style={[styles.filterButtonText, selectedStatus === status.id && styles.filterButtonTextActive]}>{status.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView> */}
        {/* End Filter Buttons Row */}
        {loading && (
          <View style={styles.spinnerContainer}>
            <Spinner
              size={Platform.OS == 'android' ? 50 : "large"}
              color="#FAA926"
            />
          </View>
        )}
        <View style={styles.body}>

          <FlatList
            data={filteredOrderList}
            renderItem={renderItem}
            keyExtractor={item => item.id.toString()}  
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataText}>{responseMsg}</Text>
              </View>
            }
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
    flex: 20,
    backgroundColor: '#EEEEEE',

    paddingTop: 10,
    paddingHorizontal: 16,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#790000',
    marginBottom: 10,
  },
  listContent: {
    paddingBottom: 100,
  },
  noDataContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    marginTop:'50%',
  },
  noDataText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#790000',

  },
  locationRow: {
    flexDirection: 'column',

  },
  locationIcon: {
    marginRight: 2,
    tintColor: '#F5A623',
  },
  locationText: {
    fontSize: 14,
    color: '#666',
    alignItems: 'center',
  },

  locationText1: {
    fontSize: 16,
    color: '#666',
    alignItems: 'flex-end',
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
  filterRow: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    height: 35,
  },
  filterButton: {
    paddingHorizontal: 5,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#fff',
    marginRight: 8,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop:8,
  },
  filterButtonActive: {
    backgroundColor: '#ea9999',//'#ebca94',
    borderColor: '#790000',
    height: 30,
  },
  filterButtonText: {
    color: '#222',
    fontWeight: '500',
    fontSize: 14, 
    height: 30,
    textAlignVertical: 'center',
  },
  filterButtonTextActive: {
    color: '#790000',
    fontWeight: 'bold',
    fontSize: 14, 
    height: 30,
    textAlignVertical: 'center',
  },
});

export default CustomerDeliveryList;
