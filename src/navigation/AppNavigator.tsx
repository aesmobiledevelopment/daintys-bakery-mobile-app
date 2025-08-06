import React, { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { GluestackUIProvider } from '@gluestack-ui/themed';
import { config } from '@gluestack-ui/config';
import { COLORS } from '../constants/Constants';
import SplashScreen from '../screens/SplashScreen';
import Login from '../screens/Login';
import AsyncStorage from '@react-native-async-storage/async-storage';
import StoresList from '../screens/StoresList';
import Home from '../screens/Home';
import StoreDetails from '../screens/StoreDetails';
import PaymentCollection from '../screens/PaymentCollection';
import Profile from '../screens/Profile';
import ProductDeliveryScreen from '../screens/ProductDeliveryScreen';
import AddSales from '../screens/AddSales';
import ProductReturn from '../screens/ProductReturn';
import AddSalesOption from '../screens/AddSalesOption';
import AddCustomer from '../screens/AddCustomer';
import SalesOrder from '../screens/SalesOrder';
import SalesOrderDetail from '../screens/SalesOrderDetail';
import NewAddSales from '../screens/NewAddSales';
import DrawerNavigator from './DrawerNavigator';
import ManagerDashboard from '../screens/ManagerDashboard';
import PurchaseOrder from '../screens/PurchaseOrder';
import SalesOrderApproval from '../screens/SalesOrderApproval';
import SalesOrderApprovalDetail from '../screens/SalesOrderApprovalDetail';
import PurchaseOrderDetail from '../screens/PurcahseOrderDetail';
import PaymentHistory from '../screens/PaymentHistory';
import SalesOrderHistory from '../screens/SalesOrderHistory';
import SalesHistory from '../screens/SalesHistory';
import ProductsInHand from '../screens/ProductsInHand';
import CustomerOrderList from '../screens/CustomerOrderList';
import CustomerOrderDetail from '../screens/CustomerOrderDetail';
import SalesOrderDetailHistory from '../screens/SalesOrderDetailHistory';

import PackingEntryList from '../screens/PackingEntryList';
import PackingEntryDetail from '../screens/PackingEntryDetail';
import PrinterScreen from '../screens/PrinterScreen';

import CustomerDeliveryList from '../screens/CustomerDeliveryList';
import CustomerDeliveryOrderDetail from '../screens/CustomerDeliveryOrderDetail';



// Define the theme
const theme = {
  ...DefaultTheme,
  roundness: 2,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.PrimaryColor,
    accent: COLORS.PrimaryColor,
    text: COLORS.FontColorPrimary,
    background: COLORS.BackgroundColor,
  },
};

// Create the stack navigator
const Stack = createStackNavigator();

const AppNavigator: React.FC = () => {
  //   return (
  //     <GluestackUIProvider config={config}>
  //       <NavigationContainer theme={theme}>
  //         <Stack.Navigator initialRouteName="SplashScreen">
  //           <Stack.Screen
  //             name="SplashScreen"
  //             component={SplashScreen}
  //             options={{ headerShown: false }}
  //           />

  //         </Stack.Navigator>
  //       </NavigationContainer>
  //     </GluestackUIProvider>
  //   );
  // };

  const [fcmToken, setFcmToken] = useState<string | null>(null);

  useEffect(() => {
    // const getToken = async () => {
    //   try {
    //     const authStatus = await messaging().requestPermission();
    //     const enabled =
    //       authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    //       authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    //       console.log('Authorization status:', authStatus);
    //       console.log('enabled status:', enabled);

    //     if (enabled) {
    //       console.log('Authorization status:', authStatus);

    //       // Get the FCM token
    //       const token = await messaging().getToken();
    //       if (token) {
    //         console.log('@@ FCM Device Token:', token);
    //         await AsyncStorage.setItem('FCM_Token', token);
    //         setFcmToken(token);
    //       }
    //     } else {
    //       Alert.alert('Notification permission denied.');
    //     }
    //   } catch (error) {
    //     console.error('Error getting FCM token:', error);
    //   }
    // };

    // getToken();

    // const unsubscribe = messaging().onTokenRefresh(async token => {
    //   console.log('FCM Token refreshed:', token);
    //   setFcmToken(token);
    //   await AsyncStorage.setItem('FCM_Token', token);
    // });

    // return unsubscribe; 
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="SplashScreen">
        <Stack.Screen
          name="SplashScreen"
          component={SplashScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={DrawerNavigator} options={{ headerShown: false }} />
        <Stack.Screen name="StoresList" component={StoresList} options={{ headerShown: false }} />
        <Stack.Screen name="StoreDetails" component={StoreDetails} options={{ headerShown: false }} />
        <Stack.Screen name="PaymentCollection" component={PaymentCollection} options={{ headerShown: false }} />
        <Stack.Screen name="Profile" component={Profile} options={{ headerShown: false }} />
        <Stack.Screen name="ProductDeliveryScreen" component={ProductDeliveryScreen} options={{ headerShown: false }} />
        <Stack.Screen name="AddSales" component={AddSales} options={{ headerShown: false }} />
        <Stack.Screen name="AddSalesOption" component={AddSalesOption} options={{ headerShown: false }} />
        <Stack.Screen name="ProductReturn" component={ProductReturn} options={{ headerShown: false }} />
        <Stack.Screen name="AddCustomer" component={AddCustomer} options={{ headerShown: false }} />
        <Stack.Screen name="SalesOrder" component={SalesOrder} options={{ headerShown: false }} />
        <Stack.Screen name="SalesOrderDetail" component={SalesOrderDetail} options={{ headerShown: false }} />
        <Stack.Screen name="NewAddSales" component={NewAddSales} options={{ headerShown: false }} />
        {/* <Stack.Screen name="Dashboard" component={DrawerNavigator} options={{ headerShown: false }} /> */}
        <Stack.Screen name="SalesOrderApproval" component={SalesOrderApproval} options={{ headerShown: false }} />
        <Stack.Screen name="SalesOrderApprovalDetail" component={SalesOrderApprovalDetail} options={{ headerShown: false }} />
        <Stack.Screen name="PurchaseOrder" component={PurchaseOrder} options={{ headerShown: false }} />
        <Stack.Screen name="PurchaseOrderDetail" component={PurchaseOrderDetail} options={{ headerShown: false }} />
        <Stack.Screen name="PaymentHistory" component={PaymentHistory} options={{ headerShown: false }} />
        <Stack.Screen name="SalesOrderHistory" component={SalesOrderHistory} options={{ headerShown: false }} />
        <Stack.Screen name="SalesHistory" component={SalesHistory} options={{ headerShown: false }} />
        <Stack.Screen name="ProductsInHand" component={ProductsInHand} options={{ headerShown: false }} />
        <Stack.Screen name="CustomerOrderList" component={CustomerOrderList} options={{ headerShown: false }} />
        <Stack.Screen name="CustomerOrderDetail" component={CustomerOrderDetail} options={{ headerShown: false }} />
        <Stack.Screen name="SalesOrderDetailHistory" component={SalesOrderDetailHistory} options={{ headerShown: false }} />

        <Stack.Screen name="PackingEntryList" component={PackingEntryList} options={{ headerShown: false }} />
        <Stack.Screen name="PackingEntryDetail" component={PackingEntryDetail} options={{ headerShown: false }} />
        <Stack.Screen name="PrinterScreen" component={PrinterScreen} options={{ headerShown: false }} />
        <Stack.Screen name="CustomerDeliveryList" component={CustomerDeliveryList} options={{ headerShown: false }} />
        <Stack.Screen name="CustomerDeliveryOrderDetail" component={CustomerDeliveryOrderDetail} options={{ headerShown: false }} />

      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
