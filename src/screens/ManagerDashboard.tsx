import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions, DrawerActions, useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { Dimensions, Pressable, ScrollView } from 'react-native';
import { View, Text, StyleSheet, Image, FlatList, SafeAreaView, TouchableOpacity } from 'react-native';
import ConfirmationDialog from '../components/ConfirmationDialog';
import Toast from 'react-native-simple-toast';
import { BASE_URL } from '../constants/Constants';
import axios from 'axios';
import { Spinner } from '@gluestack-ui/themed';

let paymentss: ArrayLike<any> | null | undefined = [
  // {
  //   id: '1',
  //   date: '15/04/2025\n10.15 AM',
  //   customer: 'KR Bakery',
  //   mode: 'Cash',
  //   amount: '₹ 3,000',
  // },
  // {
  //   id: '2',
  //   date: '15/04/2025\n10.15 AM',
  //   customer: 'Kovai Pazhamudhir',
  //   mode: 'Cheque',
  //   amount: '₹ 4,190',
  // },
  // {
  //   id: '3',
  //   date: '15/04/2025\n10.15 AM',
  //   customer: 'KSR Bakery',
  //   mode: 'Memo',
  //   amount: '₹ 1,000',
  // },
  // {
  //   id: '4',
  //   date: '15/04/2025\n10.15 AM',
  //   customer: 'Best Bakery',
  //   mode: 'Memo',
  //   amount: '₹ 1,000',
  // },
  // {
  //   id: '5',
  //   date: '15/04/2025\n10.15 AM',
  //   customer: 'Kovai Pazhamudhir',
  //   mode: 'Memo',
  //   amount: '₹ 15,000',
  // },
];

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 48) / 2;

const ManagerDashboard: React.FC = () => {
  const navigation = useNavigation();

  const [userName, setUserName] = useState<string>('');
  const [companyId, setCompanyId] = useState<string>('');
  const [dialogVisibleHS, setDialogVisibleHS] = useState(false);
  const [dialogMsgHS, setDialogMsgHS] = useState<string>('');
  const [dialogTitleHS, setDialogTitleHS] = useState<string>('');
  const [dialogLogoutFlag, setdialogLogoutFlag] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);

  const [totalCustomers, setTotalCustomers] = useState<number>(0);
  const [totalProducts, setTotalProducts] = useState<number>(0);
  const [totalSale, setTotalSale] = useState<number>(0);
  const [totalDeliveryPending, setTotalDeliveryPending] = useState<number>(0);
  const [totalDeliveryCompleted, setTotalDeliveryCompleted] = useState<number>(0);
  const [payments, setPayments] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  useEffect(() => {
    if (userName) {
      setUserName(userName);
    }
    if (companyId) {
      setCompanyId(companyId);
    }
  }, [userName, companyId]);

  const init = async () => {
    try {
      // Fetch profile id and token from AsyncStorage
      const user_detail_string = await AsyncStorage.getItem('user_detail');
      const user_detail = user_detail_string ? JSON.parse(user_detail_string) : null;
      if (user_detail) {
        setUserName(user_detail.name || '');
        setCompanyId(user_detail.company_id || '');
      }
      userDashboard();
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };
  const handleTodayStoreVisit = () => {
    navigation.navigate('StoresList');
  };

  const handleProfileScreen = () => {
    navigation.navigate('Profile');
  };

  const handleSalesOrderApproval = () => {
    // navigation.navigate('SalesOrderApproval');
  };

  const handlePurchaseOrderApproval = () => {
    navigation.navigate('PurchaseOrder');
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
    }
  };

  const handleMenuClick = () => {
    // Handle menu icon click
    console.log('Menu icon clicked');
    navigation.dispatch(DrawerActions.openDrawer());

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

  const userDashboard = async () => {
    const url = BASE_URL + 'manager-dashboard';

    const data = {
      company_id: companyId,
      filter_date: "2025-05-23",
    };

    console.log('@@ Home Request :', url, data);

    try {
      setLoading(true);

      const response = await postFormData(url, data);

      if (response.status.toLowerCase() === 'success') {
        console.log('@@ Manager Dashboard Response  :', response);
        setTotalCustomers(response.data.total_customers);
        setTotalProducts(response.data.total_products);
        setTotalSale(response.data.total_sale);
        setTotalDeliveryPending(response.data.total_delivery_pending);
        setTotalDeliveryCompleted(response.data.total_delivery_completed);
        setPayments(response.data.payment_collection);
      } else {
        Toast.show(response.message, Toast.LONG);
      }

    } catch (error: any) {
      Toast.show("Error : " + error.message, Toast.LONG);
    } finally {
      setLoading(false);
    }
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

            <Image source={require('../assets/images/user.png')} style={styles.avatar} />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.welcomeText}>Welcome Back,</Text>
              <Text style={styles.userName}>Manager Test</Text>
            </View>
          </View>

          <View style={styles.bellContainer}>
            <Pressable onPress={handleLogoutClick}>
              <Image source={require('../assets/images/notify.png')} style={styles.bellIcon} />
              {/* <View style={styles.bellBadge}>
                        <Text style={styles.bellBadgeText}>4</Text>
                      </View> */}
            </Pressable>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.body}>
          {/* <View style={{ backgroundColor: '#790000' , marginBottom:10,}}>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Today{'\n'}Store Visits</Text>
            </View>
            <View style={[styles.statBox, styles.statBoxYellow]}>
              <Text style={styles.statNumber}>150</Text>
              <Text style={styles.statLabel}>Total Products{'\n'}In Hand</Text>
            </View>
          </View>
        </View> */}
          <View style={styles.container}>
            <View style={styles.topBg} />
            <View style={styles.bottomBg} />
            {/* Cards (overlapping both backgrounds) */}
            <View style={styles.cardsRow}>
              <TouchableOpacity onPress={handleTodayStoreVisit}>
                <View style={styles.leftCard}>
                  <Text style={styles.leftNumber}>{totalCustomers}</Text>
                  <Text style={styles.leftLabel}>Today{'\n'}Stores</Text>
                </View>
              </TouchableOpacity>
              <View style={styles.rightCard}>
                <Text style={styles.rightNumber}>{totalProducts}</Text>
                <Text style={styles.rightLabel}>Total{'\n'}Products</Text>
              </View>
            </View>
          </View>

          {/* Delivery */}
          <View style={styles.deliveryBox}>
            <Text style={styles.deliveryTitle}>Today Delivery</Text>
            <View style={styles.deliveryRow}>
              <View style={[styles.deliveryCol, { borderRightWidth: 1, borderRightColor: '#DCDCDC' }]}>
                <Text style={styles.deliveryPending}>{totalDeliveryPending}</Text>
                <Text style={styles.deliveryLabel}>Pending</Text>
              </View>
              <View style={styles.deliveryCol}>
                <Text style={styles.deliveryCompleted}>{totalDeliveryCompleted}</Text>
                <Text style={styles.deliveryLabel}>Completed</Text>
              </View>
            </View>
          </View>

          {/* Sale Orders */}
          <TouchableOpacity style={styles.deliveryBox} onPress={handleSalesOrderApproval}>
            <Text style={styles.deliveryTitle}>Today Sales Order</Text>
            <View style={styles.deliveryRow}>
              <View style={[styles.deliveryCol, { borderRightWidth: 1, borderRightColor: '#DCDCDC' }]}>
                <Text style={styles.deliveryPending}>0</Text>
                <Text style={styles.deliveryLabel}>Pending</Text>
              </View>
              <View style={styles.deliveryCol}>
                <Text style={styles.deliveryCompleted}>0</Text>
                <Text style={styles.deliveryLabel}>Approved</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Sale Orders */}
          <TouchableOpacity style={styles.deliveryBox} onPress={handlePurchaseOrderApproval}>
            <Text style={styles.deliveryTitle}>Today Purchase Order</Text>
            <View style={styles.deliveryRow}>
              <View style={[styles.deliveryCol, { borderRightWidth: 1, borderRightColor: '#DCDCDC' }]}>
                <Text style={styles.deliveryPending}>0</Text>
                <Text style={styles.deliveryLabel}>Pending</Text>
              </View>
              <View style={styles.deliveryCol}>
                <Text style={styles.deliveryCompleted}>0</Text>
                <Text style={styles.deliveryLabel}>Approved</Text>
              </View>
            </View>
          </TouchableOpacity>

          {loading && (
            <View style={styles.spinnerContainer}>
              <Spinner size="large" color="#FAA926" />
            </View>
          )}


          {/* Payment Collected */}
          <View style={styles.paymentBox}>
            <Text style={styles.paymentTitle}>Today Payment Collected</Text>
            <View style={styles.paymentRow}>
              <View style={[styles.paymentCol, { borderRightWidth: 1, borderRightColor: '#983A3A' }]}>
                <Text style={styles.paymentType}>Cash</Text>
                <Text style={styles.paymentAmount}>₹ 0</Text>
              </View>
              <View style={[styles.paymentCol, { borderRightWidth: 1, borderRightColor: '#983A3A' }]}>
                <Text style={styles.paymentType}>Cheque</Text>
                <Text style={styles.paymentAmount}>₹ 0</Text>
              </View>
              <View style={styles.paymentCol}>
                <Text style={styles.paymentType}>Memo</Text>
                <Text style={styles.paymentAmount}>₹ 0</Text>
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
              <Text style={[styles.tableHeaderText, { flex: 1.2 }]}>AMOUNT</Text>
            </View>
            <FlatList
              data={payments}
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
                  <Text style={[styles.tableCell, { flex: 2, marginLeft: 10 }]}>{item.due_date_time}</Text>
                  <Text style={[styles.tableCell, { flex: 3 }]}>{item.customer?.name || 'N/A'}</Text>
                  <Text style={[styles.tableCell, { flex: 1.2 }]}>Cash</Text>
                  <Text style={[styles.tableCell, { flex: 1, textAlign: 'right', color: '#790000', fontWeight: 'bold', marginRight: 10, }]}>
                    ₹ {item.amount}
                  </Text>
                </View>
              )}
            />
            <TouchableOpacity style={styles.button}>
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
    color: '#4B0B0B',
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

export default ManagerDashboard;
