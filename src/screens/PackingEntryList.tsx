import React, { Fragment, useCallback, useEffect, useState } from 'react';
import { StyleSheet, Image, View, Text, FlatList, Dimensions, Alert, BackHandler, TouchableOpacity, Pressable, Linking, Modal, Platform, ImageBackground, ScrollView, TextInput } from 'react-native';
import { CommonActions, useFocusEffect, useNavigation } from '@react-navigation/native';
import { BASE_URL } from '../constants/Constants';
import { Spinner } from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-simple-toast';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatDate } from '../utils/dateUtils';

const screenWidth = Dimensions.get('window').width;

const PackingEntryList: React.FC = () => {

  const navigation = useNavigation();
  const [loading, setLoading] = useState<boolean>(false);
  const [packingList, setPackingList] = useState<any[]>([]);
  const [responseMsg, setReponseMsg] = useState('');
  const [purchaseStatusList, setPurchaseStatusList] = useState<any[]>([]);
  const [purchaseStatusMap, setPurchaseStatusMap] = useState<any>({});
  const [selectedStatus, setSelectedStatus] = useState<string | null>('1');
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      setPackingList([]);
      init();
    }, [])
  );

  const init = async () => {
    try {
      // const statusdata = await AsyncStorage.getItem('po_status_list');
      // if (statusdata) {
      //   const parsed = JSON.parse(statusdata);
      //   setPurchaseStatusMap(parsed);
      //   const arr = Object.entries(parsed).map(([id, value]: [string, any]) => ({
      //     id,
      //     ...value,
      //   }));
      //   setPurchaseStatusList(arr);
      // } else {
      //   setPurchaseStatusList([]);
      //   setPurchaseStatusMap({});
      // }
      packingDataList(1);
    } catch (error) {
      console.error('Error fetching data:', error);
      setPurchaseStatusList([]);
      setPurchaseStatusMap({});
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

  const packingDataList = async (id: any) => {
    let companyMasterId = await AsyncStorage.getItem('company_id') || '';
    const userID = await AsyncStorage.getItem('user_id');
    const url = `${BASE_URL}getall-packages`;
    
    const data = {
      //"filter_status": id
    };

    try {
      setLoading(true);
      console.log('customer order filter :', url, data);
      const response = await getFormData(url, data);

      console.log('Customer order filter Response Status :', response);

      if (response.status.toLowerCase() === 'success') {
        const data = response.data;
        setPackingList(data);
        setReponseMsg(response.message);
      } else {
        setPackingList([]);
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
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('PackingEntryDetail', { pakagedetails: item })}>
  <View style={styles.infoContainer}>
    <Text style={styles.storeName}>Package Code: {item.package_code}</Text>

    {/* Row 1: Product Name & Manufacture Code */}
    <View style={[styles.row, { marginTop: 5 }]}>
      <View style={styles.column}>
        <Text style={styles.locationText}>
          <Text style={{ fontWeight: 'bold' }}>Product Name:{'\n'}</Text>
          Choco Dessert
        </Text>
      </View>
      <View style={styles.column}>
        <Text style={styles.locationText}>
          <Text style={{ fontWeight: 'bold' }}>Manufacture Code:{'\n'}</Text>
          {item.manufacture_code}
        </Text>
      </View>
    </View>

    {/* Row 2: Packaged Date & Status */}
    <View style={[styles.row, { marginTop: 5 }]}>
      <View style={styles.column}>
        <Text style={styles.locationText}>
          <Text style={{ fontWeight: 'bold' }}>Packaged Date:{'\n'}</Text>
          {item.packaged_at}
        </Text>
      </View>
      <View style={styles.column}>
        <Text style={styles.locationText}>
          <Text style={{ fontWeight: 'bold' }}>Expiry Date:{'\n'}</Text>
          {item.expiry_date}
        </Text>
      </View>
    </View>

    <View style={[styles.row, { marginTop: 5 }]}>
      <View style={styles.column}>
        <Text style={styles.locationText}>
          <Text style={{ fontWeight: 'bold' }}>Added By:{'\n'}</Text>
          {item.packaged_by_name}
        </Text>
      </View>
      <View style={styles.column}>
        <Text style={styles.locationText}>
          <Text style={{ fontWeight: 'bold' }}>Status:{'\n'}</Text>
          {item.status}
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
          <Text style={styles.headerTitle}>Packages</Text>
          <View style={{ width: 32 }} />
          
        </View>

        <View style={styles.searchContainer}>
          <Image
            source={require('../assets/images/icon_search.png')} // 🔁 Replace with your icon path
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search Here..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

      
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
            data={ packingList }
            renderItem={renderItem}
            keyExtractor={item => item.id.toString()}
            //contentContainerStyle={styles.listContent}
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
    paddingBottom: 10,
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
    marginTop: '50%',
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  
  column: {
    width: '48%', // ensures both items stay in one row with gap
  },
  
  arrowIcon: {
    position: 'absolute',
    right: 10,
    top: 10,
    width: 20,
    height: 20,
    tintColor: '#999',
  },
  arrowIcon1: {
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderRadius: 10,
    paddingHorizontal: 10,
    margin: 10,
    height: 45,
  },
  searchIcon: {
    width: 22,
    height: 22,
    //tintColor: '#999', // Optional tint to match placeholder color
    marginRight:3,
    marginLeft:5,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
});

export default PackingEntryList;
