import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert,
  Modal,
  Pressable,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const REASONS = ['Expired', 'Product damage', 'Other'];

const initialProducts = [
  // { id: '1', name: 'Donuts', returnQty: '5', reason: 'Expired' },
  // { id: '2', name: 'Cookies', returnQty: '2', reason: 'Product damage' },
  // { id: '3', name: 'Puff Pastry', returnQty: '10', reason: 'Expired' },
  // { id: '4', name: 'Brownies', returnQty: '2', reason: 'Expired' },
];

const ProductReturn = () => {
  const navigation = useNavigation();
  const [products, setProducts] = useState(initialProducts);
  const [dropdown, setDropdown] = useState<{ visible: boolean; index: number | null }>({
    visible: false,
    index: null,
  });

  const handleQtyChange = (text: string, idx: number) => {
    const updated = [...products];
    updated[idx].returnQty = text.replace(/[^0-9]/g, '');
    setProducts(updated);
  };

  const handleReasonSelect = (reason: string, idx: number) => {
    const updated = [...products];
    updated[idx].reason = reason;
    setProducts(updated);
    setDropdown({ visible: false, index: null });
  };

  const renderItem = ({ item, index }: any) => (
    <View style={[styles.row, index % 2 === 0 && styles.rowAlt]}>
      <Text style={styles.cellText}>{item.name}</Text>
      <TextInput
        style={styles.input}
        value={item.returnQty}
        keyboardType="numeric"
        onChangeText={text => handleQtyChange(text, index)}
        maxLength={3}
      />
      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => setDropdown({ visible: true, index })}
      >
        <Text style={styles.dropdownText}>{item.reason}</Text>
        <Text style={styles.dropdownArrow}>▼</Text>
      </TouchableOpacity>
      {/* Dropdown Modal */}
      {dropdown.visible && dropdown.index === index && (
        <Modal transparent animationType="fade" visible>
          <Pressable style={styles.modalOverlay} onPress={() => setDropdown({ visible: false, index: null })}>
            <View style={styles.dropdownModal}>
              {REASONS.map(reason => (
                <TouchableOpacity
                  key={reason}
                  style={styles.dropdownOption}
                  onPress={() => handleReasonSelect(reason, index)}
                >
                  <Text style={styles.dropdownOptionText}>{reason}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Pressable>
        </Modal>
      )}
    </View>
  );

  const handleConfirm = () => {
    //Alert.alert('Return Confirmed!');
  };

  const handleCancel = () => {
   // Alert.alert('Return Cancelled!');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          {/* Replace with your own back icon if needed */}
          <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Product Return</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, { flex: 2 }]}>PRODUCT{"\n"}NAME</Text>
        <Text style={[styles.headerCell, { flex: 1 }]}>RETURN{"\n"}QUANTITY</Text>
        <Text style={[styles.headerCell, { flex: 2 }]}>REASON FOR{"\n"}RETURN</Text>
      </View>

      {/* Product List */}
      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        style={styles.list}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* Buttons at the bottom */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
          <Text style={styles.confirmButtonText}>Confirm</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ProductReturn;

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
    padding:12,
  },
  headerCell: { color: '#fff', fontWeight: 'bold', fontSize: 12, textAlign: 'left', flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 0.5,
    borderColor: '#eee',
    paddingHorizontal: 8,
    backgroundColor: '#fff',
  },
  rowAlt: {
    backgroundColor: '#F5F5F5',
  },
  cellText: { flex: 2, fontSize: 14, color: '#222' },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 6,
    textAlign: 'center',
    backgroundColor: '#FFFFFF',
    color: '#222',
    marginHorizontal: 4,
  },
  dropdown: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: '#FFFFFF',
    marginLeft: 4,
    justifyContent: 'space-between',
  },
  dropdownText: { color: '#222', fontSize: 14 },
  dropdownArrow: { color: '#222', fontSize: 12, marginLeft: 8 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdownModal: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 8,
    width: 200,
    elevation: 5,
  },
  dropdownOption: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  dropdownOptionText: {
    fontSize: 16,
    color: '#222',
  },
  list: { flexGrow: 0 },
  buttonContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingBottom: 24,
    paddingTop: 8,
  },
  confirmButton: {
    backgroundColor: '#FAA926',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    width:'100%',
    alignSelf:'center',
  },
  confirmButtonText: { color: '#4B0E0B', fontWeight: 'bold', fontSize: 16 },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#4B0E0B',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    width:'100%',
    alignSelf:'center',
    marginTop: 12,
  },
  cancelButtonText: { color: '#4B0E0B', fontWeight: 'bold', fontSize: 16 },
});