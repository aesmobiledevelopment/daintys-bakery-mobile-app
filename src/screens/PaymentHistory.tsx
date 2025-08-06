import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, SafeAreaView, ScrollView, FlatList, TextInput, Alert } from 'react-native';
import { formatDateTime } from '../utils/dateUtils';


const PaymentHistory: React.FC = ({ route }) => {
  const { paymentData } = route.params;
  const navigation = useNavigation();
  const [userId, setUserId] = useState('');

    const paymentTypes = {
    1: 'Cash',
    2: 'Cheque',
    3: 'Memo'
  };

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
    } catch (error) {
      console.error('Error fetching data:', error);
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
          <Text style={styles.headerTitle}>Payment History</Text>
          <View style={{ width: 32 }} />
        </View>

        <View style={styles.recentBox}>
                    {/* Table Header */}
                    <View style={styles.tableHeader}>
                      <Text style={[styles.tableHeaderText, { flex: 2 }]}>DATE</Text>
                      <Text style={[styles.tableHeaderText, { flex: 3 }]}>CUSTOMERS</Text>
                      <Text style={[styles.tableHeaderText, { flex: 0.9 }]}>MODE</Text>
                      <Text style={[styles.tableHeaderText, { flex: 1.3, textAlign: 'right' }]}>AMOUNT</Text>
                    </View>
                    <FlatList
                      data={paymentData}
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
  recentBox: {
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
   emptyContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop:'65%',
  },
  emptyText: {
    fontSize: 16,
    color: 'grey',
    textAlign: 'center',
  },
});

export default PaymentHistory;