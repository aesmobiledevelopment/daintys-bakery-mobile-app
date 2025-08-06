import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions, useFocusEffect, useNavigation, DrawerActions } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Dimensions, Pressable, ScrollView } from 'react-native';
import { View, Text, StyleSheet, Image, FlatList, SafeAreaView, TouchableOpacity } from 'react-native';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { Spinner } from '@gluestack-ui/themed';
import Toast from 'react-native-simple-toast';
import { BASE_URL, IMAGE_URL } from '../constants/Constants';
import axios from 'axios';
import { formatDateTime } from '../utils/dateUtils';

const payments = [
  {
    id: '1',
    date: '15/04/2025\n10.15 AM',
    customer: 'KR Bakery',
    mode: 'Cash',
    amount: '₹ 3,000',
  },
  {
    id: '2',
    date: '15/04/2025\n10.15 AM',
    customer: 'Kovai Pazhamudhir',
    mode: 'Cheque',
    amount: '₹ 4,190',
  },
  {
    id: '3',
    date: '15/04/2025\n10.15 AM',
    customer: 'KSR Bakery',
    mode: 'Memo',
    amount: '₹ 1,000',
  },
  {
    id: '4',
    date: '15/04/2025\n10.15 AM',
    customer: 'Best Bakery',
    mode: 'Memo',
    amount: '₹ 1,000',
  },
  {
    id: '5',
    date: '15/04/2025\n10.15 AM',
    customer: 'Kovai Pazhamudhir',
    mode: 'Memo',
    amount: '₹ 15,000',
  },
];
let paymentss: ArrayLike<any> | null | undefined = [
  {
    id: '1',
    date: '15/04/2025\n10.15 AM',
    customer: 'KR Customer',
    mode: 'Cash',
    amount: '₹ 3,000',
  },
  {
    id: '2',
    date: '15/04/2025\n10.15 AM',
    customer: 'Kovai Pazhamudhir',
    mode: 'Cheque',
    amount: '₹ 4,190',
  },
  {
    id: '3',
    date: '15/04/2025\n10.15 AM',
    customer: 'KSR Bakery',
    mode: 'Memo',
    amount: '₹ 1,000',
  },
  {
    id: '4',
    date: '15/04/2025\n10.15 AM',
    customer: 'Best Bakery',
    mode: 'Memo',
    amount: '₹ 1,000',
  },
  {
    id: '5',
    date: '15/04/2025\n10.15 AM',
    customer: 'Kovai Pazhamudhir',
    mode: 'Memo',
    amount: '₹ 15,000',
  },
];

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 48) / 2;

const Home: React.FC = () => {
  const navigation = useNavigation();

  const [userName, setUserName] = useState<string>('');
  const [companyId, setCompanyId] = useState<string>('');
  const [permissionRole, setPermissionRole] = useState<string>('');
  const [dialogVisibleHS, setDialogVisibleHS] = useState(false);
  const [dialogMsgHS, setDialogMsgHS] = useState<string>('');
  const [dialogTitleHS, setDialogTitleHS] = useState<string>('');
  const [dialogLogoutFlag, setdialogLogoutFlag] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [dashboardData, setDashboardData] = useState<any[]>([]);
  const [storeVisitCount, setStoreVisitCount] = useState<number>(0);
  const [deliveryPendingCount, setDeliveryPendingCount] = useState<number>(0);
  const [deliveryCompletedCount, setDeliveryCompletedCount] = useState<number>(0);
  const [totalInHandStocks, setTotalInHandStocks] = useState<number>(0);
  const [payments, setPaytments] = useState<any[]>([]);
  const [paymentInfo, setPaytmentInfo] = useState<any[]>([]);
  const [profileImage, setProfileImage] = useState<any>('');
  const [poStatusList, setPOStatusList] = useState<any>('');
  const [salesStatusList, setSalesStatusList] = useState<any[]>([]);

  const [soPendingCount, setSOPendingCount] = useState<number>(0);
  const [soApprovedCount, setSOApprovedCount] = useState<number>(0);
  const [poPendingCount, setPOPendingCount] = useState<number>(0);
  const [poApprovedCount, setPOApprovedCount] = useState<number>(0);

  let profileImg = '';

  const paymentTypes = {
    1: 'Cash',
    2: 'Cheque',
    3: 'Memo'
  };

  useFocusEffect(
    useCallback(() => {
      init();

      const onBackPress = () => {
        // setDialogVisibleHS(true);
        // setdialogLogoutFlag(false);
        // setDialogMsgHS('Do you want to exit the app?');
        // setDialogTitleHS('Exit App');
        BackHandler.exitApp();
        return true;
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () =>
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, [])
  );


  useEffect(() => {
    if (userName) {
      setUserName(userName);
    }
    if (companyId) {
      setCompanyId(companyId);
    }
    if (storeVisitCount) {
      setStoreVisitCount(storeVisitCount);
    }
    if (profileImage) {
      setProfileImage(profileImage);
    }
    if (totalInHandStocks) {
      setTotalInHandStocks(totalInHandStocks);
    }
    if (permissionRole) {
      setPermissionRole(permissionRole);
      console.log('permissionRole : ',permissionRole);
    }

  }, [userName, companyId, storeVisitCount, profileImage, totalInHandStocks, permissionRole]);

  const init = async () => {
    try {
      // Fetch profile id and token from AsyncStorage
      const user_detail_string = await AsyncStorage.getItem('user_detail');
      //console.log('user_detail_string : ', user_detail_string, await AsyncStorage.getItem('company_id'));
      setCompanyId(await AsyncStorage.getItem('company_id') || '');
      setPermissionRole(await AsyncStorage.getItem('permission_role') || '');
      let userPermissionRole = await AsyncStorage.getItem('permission_role') || '';
      const user_detail = user_detail_string ? JSON.parse(user_detail_string) : null;
      //console.log('user_detail : ', user_detail);
      setUserName(await AsyncStorage.getItem('username') || '');
      const photoPath = await AsyncStorage.getItem('photo') || '';
      profileImg = `${IMAGE_URL}user_photos/${photoPath}`;
      setProfileImage(profileImg);
      await AsyncStorage.setItem('profile_image', profileImg);
      console.log('profileImg : ', profileImg);

      if (userPermissionRole === '3') {
        userDashboard();
      } else {
        console.log('permissionRole : ',permissionRole);
        managerDashboard();
      }

    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const postFormData = async (url: string, data: any): Promise<any> => {
    try {
      const response = await axios.post(url, data, {
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': 'c1cbfe9d-8343-43ff-b871-aa862ad2b737',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error response:', error);
      throw error;
    }
  };

  const handleTodayStoreVisit = () => {
    if (permissionRole === '3') {
      navigation.navigate('StoresList');
    }
  };

  const handleProductsInHand = async () => {
    if (permissionRole === '3') {
      const storedStocks = await AsyncStorage.getItem('total_inhand_stocks');
      const totalInhandStocks = storedStocks ? JSON.parse(storedStocks) : [];
      navigation.navigate('ProductsInHand', { totalInhandStocks });
    }
  };

  const handleProfileScreen = () => {
    navigation.navigate('Profile');
  };

  const handleLogoutClick = () => {
    setDialogVisibleHS(true);
    setDialogMsgHS('Are you sure you want to Logout?');
    setDialogTitleHS('Confirmation');
    setdialogLogoutFlag(true);
  };

  const handleCancelHS = () => {
    setDialogVisibleHS(false);
    setdialogLogoutFlag(false);
  };

  const handleConfirmHS = () => {

    if (dialogLogoutFlag) {
      setDialogVisibleHS(false);
      AsyncStorage.clear();
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      );
    } else {
      setDialogVisibleHS(false);
      BackHandler.exitApp();
    }
  };

  const userDashboard = async () => {
    const url = BASE_URL + 'user-dashboard';

    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];

    let companyIdF = await AsyncStorage.getItem('company_id') || '';

    const data = {
      company_id: companyIdF,
      filter_date: formattedDate,
      // filter_date: "2025-06-13",
      user_id: await AsyncStorage.getItem('user_id')
    };

    console.log('@@ Home Request :', url, data);

    try {
      setLoading(true);

      const response = await postFormData(url, data);

      if (response.status.toLowerCase() === 'success') {
         console.log('@@ Home Response  :', response);
        // console.log('@@ Home Response data :', response.data);
        // console.log('@@ Home Response payment collection :', response.data.total_customers);
         console.log('@@ Home Response total_inhand_stocks :', response.data.total_inhand_stocks);
        await AsyncStorage.setItem('total_inhand_stocks', JSON.stringify(response.data.total_inhand_stocks));
        setDashboardData(response.data);
        // Set store visit count and delivery pending count from response
        setStoreVisitCount(response.data.total_store_visit || 0);
        setDeliveryPendingCount(response.data.total_delivery_pending || 0);
        setDeliveryCompletedCount(response.data.total_delivery_completed || 0);
        setTotalInHandStocks(response.data.total_inhand_stocks.length);
        setPaytments(response.data.payment_collection);
        setPaytmentInfo(response.data.payment_info);
        //setPOStatusList(response.data.po_status_list);
        //await AsyncStorage.setItem('po_status_list', JSON.stringify(response.data.po_status_list));
        await AsyncStorage.setItem('state_list', JSON.stringify(response.data.state_list));
        await AsyncStorage.setItem('sales_status_list', JSON.stringify(response.data.sale_order_state_list_key_pair));
        await AsyncStorage.setItem('po_status_list', JSON.stringify(response.data.po_status_list));
      } else {
        Toast.show(response.message, Toast.LONG);
      }

    } catch (error: any) {
      Toast.show("Error : " + error.message, Toast.LONG);
    } finally {
      setLoading(false);
    }
  };

  const managerDashboard = async () => {
    const url = BASE_URL + 'manager-dashboard';

    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];

    let companyIdF = await AsyncStorage.getItem('company_id') || '';

    const data = {
      company_id: companyIdF,
      filter_date: formattedDate,
      // filter_date: "2025-06-13",

    };
    try {
      setLoading(true);

      console.log('@@ Home Request :', url, data);

      const response = await postFormData(url, data);

      if (response.status.toLowerCase() === 'success') {
        console.log('@@ Home Response  :', response);
        setDashboardData(response.data);
        setStoreVisitCount(response.data.total_customers || 0);
        setTotalInHandStocks(response.data.total_products || 0);
        setDeliveryPendingCount(response.data.total_delivery_pending || 0);
        setDeliveryCompletedCount(response.data.total_delivery_completed || 0);

        setSOPendingCount(response.data.total_sale || 0);
        setSOApprovedCount(response.data.total_sale || 0);

        setPOPendingCount(response.data.total_pending_po || 0);
        setPOApprovedCount(response.data.total_approved_po || 0);

        setPaytments(response.data.payment_collection);
        setPaytmentInfo(response.data.payment_info);
        setSalesStatusList(response.data.sale_order_state_list_key_pair);
        await AsyncStorage.setItem('sales_status_list', JSON.stringify(response.data.sale_order_state_list_key_pair));
        setPOStatusList(response.data.po_status_list);
        await AsyncStorage.setItem('po_status_list', JSON.stringify(response.data.po_status_list));
      } else {
        Toast.show(response.message, Toast.LONG);
      }

    } catch (error: any) {
      Toast.show("Error : " + error.message, Toast.LONG);
    } finally {
      setLoading(false);
    }
  };

  const handleMenuClick = () => {
    // Handle menu icon click
    //console.log('Menu icon clicked');
    navigation.dispatch(DrawerActions.openDrawer());

  };

  const handleSalesOrderApproval = () => {
    navigation.navigate('CustomerOrderList');
  };

  const handlePurchaseOrderApproval = () => {
    navigation.navigate('PurchaseOrder');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* Header */}
        <View style={styles.header}>

          <View style={styles.profileRow}>
            <TouchableOpacity onPress={handleMenuClick}>
              <Image source={require('../assets/images/menu_new.png')} style={styles.menuicon} />
            </TouchableOpacity>

            {/* <Image source={require('../assets/images/user.png')} style={styles.avatar} /> */}
            <Image source={{ uri: profileImage }} style={styles.avatar} />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.welcomeText}>Welcome Back,</Text>
              <Text style={styles.userName}>{userName}</Text>
            </View>
          </View>

          <View style={styles.bellContainer}>
            <Pressable>
              <Image source={require('../assets/images/notify.png')} style={styles.bellIcon} />
              {/* <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>4</Text>
              </View> */}
            </Pressable>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.body}>
          <View style={styles.container}>
            <View style={styles.topBg} />
            <View style={styles.bottomBg} />
            {/* Cards (overlapping both backgrounds) */}
            {permissionRole === '3' ? (<View style={styles.cardsRow}>
              <TouchableOpacity onPress={handleTodayStoreVisit}>
                <View style={styles.leftCard}>
                  <Text style={styles.leftNumber}>{storeVisitCount}</Text>
                  <Text style={styles.leftLabel}>Today{'\n'}Store Visits</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleProductsInHand}>
                <View style={styles.rightCard}>
                  <Text style={styles.rightNumber}>{totalInHandStocks}</Text>
                  <Text style={styles.rightLabel}>Total Products{'\n'}In Hand</Text>
                </View>
              </TouchableOpacity>
            </View>)
            :
            (<View style={styles.cardsRow}>
              <View>
                <View style={styles.leftCard}>
                  <Text style={styles.leftNumber}>{storeVisitCount}</Text>
                  <Text style={styles.leftLabel}>Total{'\n'}Stores</Text>
                </View>
              </View>
              <View>
                <View style={styles.rightCard}>
                  <Text style={styles.rightNumber}>{totalInHandStocks}</Text>
                  <Text style={styles.rightLabel}>Total{'\n'}Products</Text>
                </View>
              </View>
            </View>)}
          </View>

          {/* Delivery */}
          <View style={styles.deliveryBox}>
            <Text style={styles.deliveryTitle}>Today Delivery</Text>
            <View style={styles.deliveryRow}>
              <View style={[styles.deliveryCol, { borderRightWidth: 1, borderRightColor: '#DCDCDC' }]}>
                <Text style={styles.deliveryPending}>{deliveryPendingCount}</Text>
                <Text style={styles.deliveryLabel}>Pending</Text>
              </View>
              <View style={styles.deliveryCol}>
                <Text style={styles.deliveryCompleted}>{deliveryCompletedCount}</Text>
                <Text style={styles.deliveryLabel}>Completed</Text>
              </View>
            </View>
          </View>

          {loading && (
            permissionRole === '3' ? (
              <View style={styles.spinnerContainer}>
                <Spinner size="large" color="#FAA926" />
              </View>
            ) : (
              <View style={styles.spinnerContainerMngrDash}>
                <Spinner size="large" color="#FAA926" />
              </View>
            )
          )}

          {/* Sale Orders */}
          {permissionRole === '4' && <TouchableOpacity style={styles.deliveryBox} onPress={handleSalesOrderApproval}>
            <Text style={styles.deliveryTitle}>Today Sales Order</Text>
            <View style={styles.deliveryRow}>
              <View style={[styles.deliveryCol, { borderRightWidth: 1, borderRightColor: '#DCDCDC' }]}>
                <Text style={styles.deliveryPending}>{soPendingCount}</Text>
                <Text style={styles.deliveryLabel}>Pending</Text>
              </View>
              <View style={styles.deliveryCol}>
                <Text style={styles.deliveryCompleted}>{soApprovedCount}</Text>
                <Text style={styles.deliveryLabel}>Approved</Text>
              </View>
            </View>
          </TouchableOpacity>}

          {/* Purchase Orders */}
          {permissionRole === '4' && <TouchableOpacity style={styles.deliveryBox} onPress={handlePurchaseOrderApproval}>
            <Text style={styles.deliveryTitle}>Today Purchase Order</Text>
            <View style={styles.deliveryRow}>
              <View style={[styles.deliveryCol, { borderRightWidth: 1, borderRightColor: '#DCDCDC' }]}>
                <Text style={styles.deliveryPending}>{poPendingCount}</Text>
                <Text style={styles.deliveryLabel}>Pending</Text>
              </View>
              <View style={styles.deliveryCol}>
                <Text style={styles.deliveryCompleted}>{poApprovedCount}</Text>
                <Text style={styles.deliveryLabel}>Approved</Text>
              </View>
            </View>
          </TouchableOpacity>}


          {/* Payment Collected */}
          <View style={styles.paymentBox}>
            <Text style={styles.paymentTitle}>Today Payment Collected</Text>
            <View style={styles.paymentRow}>
              <View style={[styles.paymentCol, { borderRightWidth: 1, borderRightColor: '#983A3A' }]}>
                <Text style={styles.paymentType}>Cash</Text>
                <Text style={styles.paymentAmount}>₹ {paymentInfo.total_payment_cash || 0}</Text>
              </View>
              <View style={[styles.paymentCol, { borderRightWidth: 1, borderRightColor: '#983A3A' }]}>
                <Text style={styles.paymentType}>Cheque</Text>
                <Text style={styles.paymentAmount}>₹ {paymentInfo.total_payment_cheque || 0}</Text>
              </View>
              <View style={styles.paymentCol}>
                <Text style={styles.paymentType}>Memo</Text>
                <Text style={styles.paymentAmount}>₹ {paymentInfo.total_payment_memo || 0}</Text>
              </View>
            </View>
          </View>

          {/* Recent Payments */}
          <Text style={styles.recentTitle}>Recent Payment Collected</Text>
          <View style={styles.recentBox}>
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, { flex: 2 }]}>DATE</Text>
              <Text style={[styles.tableHeaderText, { flex: 3 }]}>CUSTOMERS</Text>
              <Text style={[styles.tableHeaderText, { flex: 0.9 }]}>MODE</Text>
              <Text style={[styles.tableHeaderText, { flex: 1.3, textAlign: 'right' }]}>AMOUNT</Text>
            </View>
            <FlatList
              data={payments.slice(0, 3)}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.tableContent}
              ListEmptyComponent={() => (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No Payments Found</Text>
                </View>
              )}
              renderItem={({ item, index }) => (
                <View
                  style={[
                    styles.tableRow,
                    { backgroundColor: index % 2 === 0 ? '#ffffff' : '#EEEEEE' },
                  ]}
                >
                  <Text style={[styles.tableCell, { flex: 2, marginLeft: 10 }]}>{formatDateTime(item.due_date_time)}</Text>
                  <Text style={[styles.tableCell, { flex: 3 }]}>{item.customer?.name || 'N/A'}</Text>
                  {/* <Text style={[styles.tableCell, { flex: 1.2 }]}>Cash</Text> */}
                  <Text style={[styles.tableCell, { flex: 1.2 }]}>
                    {paymentTypes[item.payment_type] || ''}
                  </Text>
                  <Text style={[styles.tableCell, { flex: 1, textAlign: 'right', color: '#790000', fontWeight: 'bold', marginRight: 10, }]}>
                    ₹ {item.amount}
                  </Text>
                </View>
              )}
            />
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('PaymentHistory', { paymentData: payments })}>
              <Text style={styles.buttonText}>View All</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ConfirmationDialog
          visible={dialogVisibleHS}
          title={dialogTitleHS}
          message={dialogMsgHS}
          onCancel={handleCancelHS}
          onConfirm={handleConfirmHS}
        />

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#790000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    paddingBottom: 2,
    backgroundColor: '#790000',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#fff',
  },
  menuicon: {
    padding: 13,
    marginRight: 15,
  },
  welcomeText: {
    color: '#fff',
    fontSize: 13,
  },
  userName: {
    color: '#FAA926',
    fontWeight: 'bold',
    fontSize: 17,
    marginTop: 2,
  },
  bellContainer: {
    position: 'relative',
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellIcon: {
    width: 40,
    height: 40,
    tintColor: '#fff',
  },
  bellBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#FAA926',
    borderRadius: 10,
    width: 15,
    height: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellBadgeText: {
    color: '#EEEEEE',
    fontWeight: 'bold',
    fontSize: 10,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 8,
    marginHorizontal: 18,

  },
  statBox: {
    flex: 1,
    backgroundColor: '#4B0B0B',
    borderRadius: 10,
    marginRight: 8,
    alignItems: 'center',
    paddingVertical: 18,
  },
  statBoxYellow: {
    backgroundColor: '#FFC32B',
    marginRight: 0,
  },
  statNumber: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 4,
  },
  deliveryBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginHorizontal: 18,
    padding: 16,
    marginBottom: 12,
    marginTop: 2,
  },
  deliveryTitle: {
    color: '#790000',
    fontWeight: 'bold',
    fontSize: 20,
    marginBottom: 10,
  },
  deliveryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  deliveryCol: {
    alignItems: 'center',
    flex: 1,
  },
  deliveryPending: {
    color: '#F5A623',
    fontWeight: 'bold',
    fontSize: 35,
  },
  deliveryCompleted: {
    color: '#0A9D58',
    fontWeight: 'bold',
    fontSize: 35,
  },
  deliveryLabel: {
    color: '#3F3F3F',
    fontSize: 16,
    marginTop: 2,
  },
  paymentBox: {
    backgroundColor: '#790000',
    borderRadius: 16,
    marginHorizontal: 18,
    padding: 16,
    marginBottom: 12,
  },
  paymentTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 20,
    marginBottom: 10,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  paymentCol: {
    alignItems: 'center',
    flex: 1,
  },
  paymentType: {
    color: '#fff',
    fontSize: 15,

    marginBottom: 2,
  },
  paymentAmount: {
    color: '#FAA926',
    fontSize: 17,
    fontWeight: 'bold',
  },
  recentBox: {

    marginTop: 1,
    //padding: 10,
    flex: 1,
  },
  recentTitle: {
    color: '#790000',
    fontWeight: 'bold',
    fontSize: 20,
    marginBottom: 10,
    marginLeft: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    textAlign: 'center',
    backgroundColor: '#4B0E0B',
    paddingBottom: 8,
    padding: '3%',
    alignItems: 'center',
    justifyContent: 'space-between',

  },
  tableHeaderText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
    marginBottom: 5,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
  },
  tableCell: {
    fontSize: 13,
    color: '#222',
    alignSelf: 'center',
  },
  body: {
    flex: 1,
    backgroundColor: '#EEEEEE',
  },
  tableContent: {

  },
  button: {
    paddingBottom: 10,
    paddingTop: 10,
    borderRadius: 8,
    backgroundColor: '#FAA926',
    alignItems: 'center',
    margin: 15,
  },
  buttonText: {
    alignSelf: 'center',
    fontSize: 14,
    color: '#4B0E0B',
    fontWeight: 'bold',
  },
  container: {
    height: 170,
    position: 'relative',
  },
  topBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '60%',
    backgroundColor: '#790000',
    zIndex: 0,
  },
  bottomBg: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'absolute',
    top: 30,
    left: 16,
    right: 16,
    zIndex: 2,
  },
  leftCard: {
    width: CARD_SIZE,
    height: '150%',
    backgroundColor: '#4B0B0B',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightCard: {
    width: CARD_SIZE,
    height: '150%',
    backgroundColor: '#FAA926',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftNumber: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  leftLabel: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 4,
  },
  rightNumber: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  rightLabel: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 4,
  },
  spinnerContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }],
    zIndex: 20,
  },
  spinnerContainerMngrDash: {
    position: 'absolute',
    top: '30%',
    left: '50%',
    transform: [{ translateX: -20 }],
    zIndex: 20,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: 'grey',
    textAlign: 'center',
    marginTop: '6%',
  },
});

export default Home;
