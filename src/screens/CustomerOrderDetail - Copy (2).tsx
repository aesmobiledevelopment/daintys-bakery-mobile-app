import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  Image,
} from 'react-native';

const dummyOrderData = {
  saleOrderNo: 'CO-000025',
  saleDate: '14/06/2025',
  status: 1,
  customerName: '2',
  customerAddress: 'test address,rspuram',
  saleBy: '',
  products: [
    { id: '1', name: 'Choco Lava', price: 170.5, orderedQty: 10, delQty: '10' },
    { id: '2', name: 'Black Forest', price: 250.0, orderedQty: 5, delQty: '5' },
    { id: '3', name: 'Red Velvet', price: 200.0, orderedQty: 8, delQty: '8' },
  
  ],
  subTotal: 1705.00,
  other: 0.00,
  discount: 455.00,
  taxAmount: 0.00,
  grandTotal: 1250.00,
};

type Product = {
  id: string;
  name: string;
  price: number;
  orderQty: string;
  taxRate: number;
  product?: {
    name: string;
    sale_price?: number;
  };
  
};

const CustomerOrderDetail: React.FC = () => {
  const navigation = useNavigation();
  const [orderData, setOrderData] = useState(dummyOrderData);

  const handleDelQtyChange = (value: string, productId: string) => {
    setOrderData(prevData => {
      const updatedProducts = prevData.products.map(product =>
        product.id === productId ? { ...product, delQty: value } : product
      );
      
      // Calculate new subtotal
      const newSubTotal = updatedProducts.reduce((total, product) => {
        const delQty = parseFloat(product.delQty) || 0;
        return total + (product.price * delQty);
      }, 0);

      // Calculate new grand total
      const newGrandTotal = newSubTotal + prevData.other - prevData.discount + prevData.taxAmount;

      return {
        ...prevData,
        products: updatedProducts,
        subTotal: newSubTotal,
        grandTotal: newGrandTotal
      };
    });
  };

  const handleDeleteProduct = (productId: string) => {
    setOrderData(prevData => {
      const updatedProducts = prevData.products.filter(product => product.id !== productId);
      
      // Calculate new subtotal
      const newSubTotal = updatedProducts.reduce((total, product) => {
        const delQty = parseFloat(product.delQty) || 0;
        return total + (product.price * delQty);
      }, 0);

      // Calculate new grand total
      const newGrandTotal = newSubTotal + prevData.other - prevData.discount + prevData.taxAmount;

      return {
        ...prevData,
        products: updatedProducts,
        subTotal: newSubTotal,
        grandTotal: newGrandTotal
      };
    });
  };

  const handleApproveOrder = () => {
    // Prepare the data for submission
    const submissionData = {
      saleOrderNo: orderData.saleOrderNo,
      products: orderData.products.map(product => ({
        productId: product.id,
        deliveryQuantity: parseFloat(product.delQty) || 0
      }))
    };

    // Log the data for now - you can replace this with your API call
    console.log('Submitting order approval:', submissionData);
    
    // Here you would typically make an API call to submit the data
    // Example:
    // try {
    //   const response = await api.approveOrder(submissionData);
    //   if (response.success) {
    //     navigation.goBack();
    //   }
    // } catch (error) {
    //   console.error('Error approving order:', error);
    // }
  };

  const renderProductItem = ({ item }: { item: typeof dummyOrderData.products[0] }) => (
    <View style={styles.productRow}>
      <Text style={styles.productName}>{item.name} (₹{item.price})</Text>
      <Text style={styles.orderedQty}>{item.orderedQty}</Text>
      <TextInput
        style={styles.delQtyInput}
        keyboardType="numeric"
        value={item.delQty}
        onChangeText={(text) => handleDelQtyChange(text, item.id)}
      />
      <TouchableOpacity 
        style={styles.deleteButton}
        onPress={() => handleDeleteProduct(item.id)}
      >
        <Image
          source={require('../assets/images/image_delete.png')}
          style={styles.uploadIcon}
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Image source={require('../assets/images/arrow_back.png')} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sales Order Detail</Text>
        <View style={{ width: 32 }} />
      </View>

      <View style={styles.mainContent}>
        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          <View style={styles.infoContainer}>
            <View style={styles.infoSection}>
              <View style={styles.customerInfoContainer}>
                <Text style={[styles.infoText, { fontWeight: 'bold', fontSize: 20, color: '#790000', marginTop: 10 }]}>Sale Order No : {dummyOrderData.saleOrderNo}</Text>
                <View style={{ flexDirection: 'row', marginTop: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationText}>
                      <Text style={{ fontWeight: 'bold' }}>Sale Date:{'\n'}</Text>
                      {dummyOrderData.saleDate}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationText1}>
                      <Text style={{ fontWeight: 'bold' }}>Status:{'\n'}</Text>
                      In-progress
                    </Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                  <Text style={styles.locationText}>
                    <Text style={{ fontWeight: 'bold' }}>Customer Name:{'\n'}</Text>
                    John Doe Updated
                  </Text>
                  <Text style={styles.locationText1}>
                    <Text style={{ fontWeight: 'bold' }}>Sale By:{'\n'}</Text>
                    Demo Driver
                  </Text>
                </View>
              </View>
            </View>

            <View style={[styles.infoSection, { marginBottom: 10 }]}>
              <View style={styles.customerInfoContainer}>
                <View style={{ flexDirection: 'row', marginTop: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationText}>
                      <Text style={{ fontWeight: 'bold' }}>Customer Address:{'\n'}</Text>
                      RSPuram, Coimbatore.
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.productTable}>
            <View style={styles.tableHeader}>
              <Text style={styles.headerText}>PRODUCT NAME</Text>
              <Text style={styles.headerText}>ORDERED QTY</Text>
              <Text style={[styles.headerText, { marginRight: 10 }]}>DEL. QTY</Text>
              <Text style={styles.headerTextEmpty}></Text>
            </View>
            <FlatList
              data={orderData.products}
              renderItem={renderProductItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </View>
        </ScrollView>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.approveButton} 
            onPress={handleApproveOrder}
          >
            <Text style={styles.buttonApproveText}>Approve Order</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={() => console.log('Cancel Order')}>
            <Text style={styles.buttonCancelText}>Cancel Order</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  mainContent: {
    flex: 1,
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
  scrollViewContent: {
    flexGrow: 1,
    
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  orderNo: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#790000',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  detailText: {
    fontSize: 14,
    color: '#555',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1.5,
  },
  productTable: {
    backgroundColor: '#fff',
    marginBottom: 10,
    width: '100%',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#790000',
    paddingVertical: 10,
    paddingHorizontal: 0,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    width: '100%',
  },
  headerText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  headerTextEmpty: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 0.2,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    width: '100%',
  },
  productName: {
    flex: 2,
    fontSize: 14,
  },
  orderedQty: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    marginRight:30,
  },
  delQtyInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    textAlign: 'center',
    height: 35,
    paddingHorizontal: 5,
    fontSize: 14,
  },
  deleteButton: {
    paddingLeft: 10,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  summaryText: {
    fontSize: 16,
    color: '#555',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8B0000', // Deep red
  },
  grandTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8B0000', // Deep red
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  approveButton: {
    backgroundColor: '#FFA500', // Orange
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderColor: '#8B0000', // Deep red border
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  buttonApproveText: {
    color: '#790000',
    fontSize: 16,
    fontWeight: 'bold',
  },
   buttonCancelText: {
    color: '#790000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  uploadIcon: {
    width: 35,
    height: 35,
    marginBottom: 8,
    resizeMode: 'contain',
  },
  infoContainer: {
    flexDirection: 'column',
    paddingHorizontal: 2,
    marginBottom: 2,
  },
  infoSection: {
    flex: 1,
  },
  customerInfoContainer: {
    flexDirection: 'column',
    paddingHorizontal: 10,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 2,
    color: '#666',
  },
  locationText: {
    fontSize: 16,
    color: '#666',
    alignItems: 'center',
    flexWrap: 'wrap',
    flex: 1,
  },

  locationText1: {
    fontSize: 14,
    color: '#666',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    flex: 1,
  },
});

export default CustomerOrderDetail;
