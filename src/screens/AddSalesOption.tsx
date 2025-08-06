import Toast from 'react-native-simple-toast';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Image, View, Text, TouchableOpacity, FlatList, StyleSheet, SafeAreaView } from 'react-native';

const WORKSPACES = [
  {
    key: 'inhand',
    label: 'In-Hand Sale',
    color: '#790000',
    icon: require('../assets/images/add_sale_icon.png'), 
  },
  {
    key: 'sales',
    label: 'New Sale order',
    color: '#790000',
    icon: require('../assets/images/product_return_icon.png'), 
  },
  {
    key: 'history',
    label: 'History of Sale',
    color: '#790000',
    icon: require('../assets/images/add_sale_icon.png'), 
  },
   {
    key: 'salesorderhistory',
    label: 'History of Sales Order',
    color: '#790000',
    icon: require('../assets/images/add_sale_icon.png'), 
  },
];

const AddSalesOption: React.FC = ({ route }) => {
  const { customerId } = route.params;
  const navigation = useNavigation();

  const handleWorkspacePress = (key: string) => {
    if(key === 'inhand'){
      navigation.navigate('AddSales', {customerId});
    } else if(key === 'sales') {
      navigation.navigate('NewAddSales', {customerId});
      // Toast.show('We will get back shortly',Toast.LONG);
    } else if(key === 'history'){
      navigation.navigate('SalesHistory', {customerId});
    } else {
      // Toast.show('We will get back shortly',Toast.LONG);
      navigation.navigate('SalesOrderHistory', {customerId});
    }
    
  };

  const renderItem = ({ item }: any) => (
    <TouchableOpacity style={styles.listItem} onPress={() => handleWorkspacePress(item.key)}>
      <View style={[styles.iconCircle, { backgroundColor: item.color }]}> 
        <Image source={item.icon} style={styles.itemIcon} />
      </View>
      <Text style={styles.itemLabel}>{item.label}</Text>
    </TouchableOpacity>
  );

  const handleAddSales = () => {
    navigation.navigate('AddSalesOption');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Sale Option</Text>
        <View style={{ width: 40 }} />
      </View>
      {/* Workspace List */}
      <FlatList
        data={WORKSPACES}
        renderItem={renderItem}
        keyExtractor={item => item.key}
        contentContainerStyle={styles.listContainer}
      />
    </SafeAreaView>
  );
};

export default AddSalesOption;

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
  listContainer: {
    paddingTop: 5,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 22,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 18,
  },
  itemIcon: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
  },
  itemLabel: {
    fontSize: 16,
    color: '#222',
    fontWeight: '500',
  },
});