import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Button,
  PermissionsAndroid,
  Platform,
  Alert,
  Modal,
  TouchableOpacity,
  FlatList,
  Image,
} from 'react-native';
import RNBluetoothClassic, {
  BluetoothDevice,
} from '@mickesvensson/react-native-bluetooth-classic';

const PrinterScreen = () => {
  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<BluetoothDevice | null>(null);
  const [isModalVisible, setModalVisible] = useState(false);
  const [pendingPrint, setPendingPrint] = useState(false);

  useEffect(() => {
    checkModule();
    requestPermissions();
  }, []);

  const checkModule = () => {
    if (!RNBluetoothClassic) {
      Alert.alert('Error', 'Bluetooth module not loaded. Check native module setup.');
      console.error('RNBluetoothClassic is null');
    }
  };

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);

        const denied = Object.values(granted).some(
          (status) => status !== PermissionsAndroid.RESULTS.GRANTED
        );
        if (denied) {
          Alert.alert('Permission Denied', 'Bluetooth permissions are required.');
        }
      } catch (error) {
        console.error('Permission Error:', error);
      }
    }
  };

  const scanDevices = async () => {
    try {
      const bonded = await RNBluetoothClassic.getBondedDevices();
      setDevices(bonded);
    } catch (error: any) {
      console.log('Scan Error:', error);
      Alert.alert('Scan Failed', error.message || 'Unable to retrieve devices');
    }
  };

  const connectToDevice = async (device: BluetoothDevice) => {
    try {
      const connected = await device.connect();
      if (connected) {
        setConnectedDevice(device);
        setModalVisible(false);
        Alert.alert('Connected', `Connected to ${device.name}`);

        if (pendingPrint) {
          setPendingPrint(false);
          await sendPrintData(device);
        }
      }
    } catch (error: any) {
      console.log('Connection Error:', error);
      Alert.alert('Connection Failed', error.message || 'Failed to connect');
    }
  };

  const sendPrintData = async (device: BluetoothDevice) => {
    try {
      const billText =
        '      DaintysBakery\n' +
        '-------------------------------\n' +
        'Date: 2025-07-22  Time: 15:45\n' +
        'Invoice No: INV-1023\n' +
        'Cashier: John\n' +
        '-------------------------------\n' +
        'Item            Qty   Price\n' +
        '-------------------------------\n' +
        'Paracetamol      2   ₹40.00\n' +
        'Vitamin C        1   ₹25.00\n' +
        'Bandage          3   ₹30.00\n' +
        '-------------------------------\n' +
        'Subtotal:            ₹95.00\n' +
        'Tax (5%):             ₹4.75\n' +
        '-------------------------------\n' +
        'Total:                ₹99.75\n' +
        '-------------------------------\n' +
        'Thank you for visiting!\n' +
        'Get well soon!\n\n\n';

      await device.write(billText);
      Alert.alert('Print Success', 'Sample bill printed.');
    } catch (error: any) {
      console.log('Print Error:', error);
      Alert.alert('Print Failed', error.message || 'Write failed');
    }
  };

  const printData = async () => {
    if (connectedDevice) {
      await sendPrintData(connectedDevice);
    } else {
      setPendingPrint(true);
      await scanDevices();
      setModalVisible(true);
    }
  };

  return (
    <View style={{ padding: 20, flex: 1, justifyContent: 'flex-start' }}>
      {/* Header */}
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' }}>
        Bluetooth Classic Printer
      </Text>

      {/* Printer status center text */}
      <View style={{ alignItems: 'center', marginBottom: 30 }}>
        <Text style={{ fontSize: 18, fontWeight: '600', color: connectedDevice ? 'green' : 'red' }}>
          {connectedDevice ? `Connected to: ${connectedDevice.name}` : 'Printer not connected'}
        </Text>
      </View>

      {/* Print button */}
      <View>
        <Button title="Print Test Receipt" onPress={printData} />
      </View>

      {/* Modal for printer selection */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={{ flex: 1, justifyContent: 'center', backgroundColor: '#000000aa' }}>
          <View style={{ backgroundColor: '#fff', margin: 20, padding: 20, borderRadius: 10,position: 'relative',}}>

          <TouchableOpacity
        onPress={() => setModalVisible(false)}
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          backgroundColor: '#ddd',
          borderRadius: 15,
          width: 30,
          height: 30,
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 10,
        }}
      >
        <Image
    source={require('../assets/images/grey_cancel.png')} // Adjust path if needed
    style={{ width: 25, height: 25, tintColor: '#333' }} // Use tintColor for dark/light theme
    resizeMode="contain"
  />
      </TouchableOpacity>

            <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
              Select a Printer
            </Text>
            <FlatList
              data={devices}
              keyExtractor={(item) => item.address}
              renderItem={({ item }) => (
                <View
                  style={{
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderColor: '#ccc',
                  }}
                >
                  <Text style={{ fontWeight: 'bold' }}>{item.name}</Text>
                  <Text>{item.address}</Text>
                  <View style={{ marginTop: 8 }}>
                    <Button
                      title="Connect & Print"
                      onPress={() => connectToDevice(item)}
                    />
                  </View>
                </View>
              )}
            />
            {/* <Button title="Cancel" onPress={() => setModalVisible(false)} /> */}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default PrinterScreen;
