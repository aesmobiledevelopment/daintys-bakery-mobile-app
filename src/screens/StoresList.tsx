import React, { Fragment, useCallback, useEffect, useState } from 'react';
import { StyleSheet, Image, View, Text, FlatList, Dimensions, Alert, BackHandler, TouchableOpacity, Pressable, Linking, Modal, Platform, ImageBackground, ScrollView, TextInput } from 'react-native';
import { CommonActions, useFocusEffect, useNavigation } from '@react-navigation/native';
import { BASE_URL } from '../constants/Constants';
import { Spinner } from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-simple-toast';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const screenWidth = Dimensions.get('window').width;

const StoresList: React.FC = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState<boolean>(false);
  const [responseMsg, setReponseMsg] = useState('');
  const [storesDataList, setStoresDataList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredStores, setFilteredStores] = useState<any[]>([]);

  const [userId, setUserId] = useState('');

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  useEffect(() => {
    // Filter stores whenever searchQuery changes
    const filtered = storesDataList.filter(store =>
      store.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredStores(filtered);
  }, [searchQuery, storesDataList]);

   useEffect(() => {
    if(userId){
      setUserId(userId);
    }
  }, [userId]);

  const init = async () => {
    try {
      console.log('user id :',await AsyncStorage.getItem('user_id'));
      setUserId(await AsyncStorage.getItem('user_id') || '');
      storesList();
      setSearchQuery('');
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

  const storesList = async () => {
    // const url = BASE_URL + 'users/5/visits';
    const userID = await AsyncStorage.getItem('user_id');
    const url = `${BASE_URL}users/${userID}/visits`;
    const data = {};

    try {
      setLoading(true);
      console.log('Store List Request :', url, data);
      const response = await getFormData(url, data);

      console.log('Store List Response Status :', response.status);
      if (response.status.toLowerCase() === 'success') {
        const data = response.data;
        const customerData = data.map((visit) => visit.customer);
        console.log('Store List Response customerData:', customerData);
        setStoresDataList(customerData);
        setFilteredStores(customerData);
        setReponseMsg(response.message);
      } else {
        setStoresDataList([]);
        setFilteredStores([]);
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
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('StoreDetails', { item })}
      activeOpacity={0.7}
    >
      <Image source={{ uri: item.photo }} style={styles.storeImage} />
      <View style={styles.infoContainer}>
        <Text style={styles.storeName}>{item.name}</Text>
        <View style={styles.locationRow}>
          <Image source={require('../assets/images/location.png')} style={styles.locationIcon} />
          <Text style={styles.locationText}>{item.address}</Text>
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
      </View>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Stores Visit</Text>
          <View style={{ width: 32 }} />
        </View>
        <View style={styles.body}>
          <Text style={styles.listTitle}>Stores List</Text>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search stores..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {loading && (
            <View style={styles.spinnerContainer}>
              <Spinner
                size={Platform.OS == 'android' ? 50 : "large"}
                color="#FAA926"
              />
            </View>
          )}
          <FlatList
            data={filteredStores}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Text style={{
              textAlign: 'center',
              marginTop: '50%',
              fontSize: 16,
              color: 'grey', justifyContent: 'center', alignContent: 'center'
            }}>{responseMsg}</Text>}
            nestedScrollEnabled={true}
          />
        </View>
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('AddCustomer')}
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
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
    backgroundColor: '#F5F5F5',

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
    backgroundColor: '#FFFFFF',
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
    flexDirection: 'row',
    // alignItems: 'center',
  },
  locationIcon: {
    marginTop: 3,
    marginRight: 2,
    tintColor: '#F5A623',
  },
  locationText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 3,
    alignItems: 'center',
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
  searchContainer: {
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#DDD',
  },
});

export default StoresList;
