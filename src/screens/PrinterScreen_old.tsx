import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Button,
  FlatList,
  PermissionsAndroid,
  Platform,
  Alert,
} from 'react-native';
import RNBluetoothClassic, {
  BluetoothDevice,
} from '@mickesvensson/react-native-bluetooth-classic';

import RNFetchBlob from 'react-native-blob-util';


const PrinterScreen = () => {
  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<BluetoothDevice | null>(null);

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

        const denied = Object.values(granted).some((status) => status !== PermissionsAndroid.RESULTS.GRANTED);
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
        Alert.alert('Connected', `Connected to ${device.name}`);
      }
    } catch (error: any) {
      console.log('Connection Error:', error);
      Alert.alert('Connection Failed', error.message || 'Failed to connect');
    }
  };

  const getImageAsBase64 = async (url: string): Promise<string> => {
    const response = await fetch(url);
    const blob = await response.blob();
    const reader = new FileReader();
  
    return new Promise((resolve, reject) => {
      reader.onerror = () => reject('Failed to convert to base64');
      reader.onloadend = () => {
        const base64data = reader.result?.toString().split(',')[1];
        resolve(base64data || '');
      };
      reader.readAsDataURL(blob);
    });
  };

  const printImage = async () => {
    if (!connectedDevice) {
      Alert.alert('Not Connected', 'Please connect to a printer first.');
      return;
    }
  
    try {
      const imageUrl =
        'https://beta81.thewebsitepreview.com/daintysbakery/dev/uploads/white_label/1747740590_logo%20(2).png';
  
      const base64Image = await getImageAsBase64(imageUrl);
      const imageBuffer = Buffer.from(base64Image, 'base64');
  
      // Init & cut commands (optional)
      const escInit = Buffer.from([0x1b, 0x40]); // ESC @
      const escCut = Buffer.from([0x1d, 0x56, 0x00]); // GS V 0 (cut)
  
      await connectedDevice.write(escInit);
      await connectedDevice.write(imageBuffer); // ⚠️ May not print without raster encoding
      await connectedDevice.write(escCut);
  
      Alert.alert('Success', 'Base64 image sent to printer.');
    } catch (error: any) {
      console.log('Print Image Error:', error);
      Alert.alert('Failed', error.message || 'Image write failed');
    }
  };

  const printData = async () => {
    if (!connectedDevice) {
      Alert.alert('Not Connected', 'Please connect to a printer first.');
      return;
    }
  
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
  
      await connectedDevice.write(billText);
      Alert.alert('Print Success', 'Sample bill printed.');
    } catch (error: any) {
      console.log('Print Error:', error);
      Alert.alert('Print Failed', error.message || 'Write failed');
    }
  };

  const printData_ = async () => {
    if (!connectedDevice) {
      Alert.alert('Not Connected', 'Please connect to a printer first.');
      return;
    }

    try {
      const text = 'Hello from SRK-Z91\nThis is a test print via Bluetooth Classic.\n\n';
      await connectedDevice.write(text);
      Alert.alert('Print Success', 'Text sent to printer.');
    } catch (error: any) {
      console.log('Print Error:', error);
      Alert.alert('Print Failed', error.message || 'Write failed');
    }
  };

  return (
    <View style={{ padding: 20, flex: 1 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>
        Bluetooth Classic Printer
      </Text>

      <Button title="Scan Paired Devices" onPress={scanDevices} />

      <FlatList
        data={devices}
        keyExtractor={(item) => item.address}
        renderItem={({ item }) => (
          <View
            style={{
              padding: 10,
              borderBottomWidth: 1,
              borderColor: '#ccc',
              marginTop: 10,
            }}
          >
            <Text style={{ fontWeight: 'bold' }}>{item.name}</Text>
            <Text>{item.address}</Text>
            <Button title="Connect" onPress={() => connectToDevice(item)} />
          </View>
        )}
      />

      <View style={{ marginTop: 20 }}>
        <Button title="Print Test Receipt" onPress={printData} disabled={!connectedDevice} />
        <View style={{ marginTop: 10 }} />
        <Button title="Print Image" onPress={printImage} disabled={!connectedDevice} />
      </View>
    </View>
  );
};

export default PrinterScreen;
