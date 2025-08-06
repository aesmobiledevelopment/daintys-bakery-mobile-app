import React, { useCallback, useEffect, useState } from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import CustomDrawerContent from '../screens/CustomDrawerContent'; // Adjust the path as needed
import Home from '../screens/Home';
import ProfileScreen from '../screens/Profile';
import { Alert, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import ManagerDashboard from '../screens/ManagerDashboard';
import PackingEntryList from '../screens/PackingEntryList';

const Drawer = createDrawerNavigator();

const DrawerNavigator: React.FC = () => {

  const [permissionRole, setPermissionRole] = useState('');
  const [showApproval, setShowApproval] = useState<boolean>(false);
  const [approvalCount, setApprovalCount] = useState(0);
  const [showApprovalCount, setShowApprovalCount] = useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  useEffect(() => {
    if (permissionRole) {
      setPermissionRole(permissionRole);
      console.log('permissionRole', permissionRole);
    }
    // if(approvalCount){
    //   if(approvalCount > 0)
    //     setShowApprovalCount(true);
    //   else 
    //   setShowApprovalCount(false);
    //   console.log('approval count ',approvalCount);
    // }
  }, [permissionRole]);

  async function init() {
    try {
      const permission_role = await AsyncStorage.getItem('permission_role');
      setPermissionRole(permission_role || '');
      const approvalCountString = await AsyncStorage.getItem('totalCountForApproval');
      // Convert string to number. Use `parseInt` or `parseFloat` as needed.
      // const approvalCountNumber = approvalCountString ? parseInt(approvalCountString, 10) : 0;
      // setApprovalCount(approvalCountNumber);
    } catch (error) {
      console.error('Error retrieving data from AsyncStorage:', error);
    }
  }

  const handleWillBack = () => {
    Alert.alert(
      '',
      'We will get Back Shortly...',
      [
        {
          text: 'OK',
          onPress: () => console.log('OK Pressed'),
        },
      ],
      { cancelable: false } // You can set this to true if you want the alert to be dismissible by tapping outside
    );
  };
  return (
    <Drawer.Navigator initialRouteName="Home"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerActiveTintColor: '#790000', // Selected item text color
        //drawerInactiveTintColor: '#000000', // Unselected item text color
      }}
    >
      <Drawer.Screen name="Home" component={Home} options={{ headerShown: false, drawerIcon: () => <Image source={require('../assets/images/home.png')} style={{ width: 25, height: 25 }} />, drawerLabelStyle: { fontSize: 18, color: '#790000', } }} />
      <Drawer.Screen name="My Profile" component={ProfileScreen} options={{ headerShown: false, drawerIcon: () => <Image source={require('../assets/images/myprofile.png')} style={{ width: 25, height: 25 }} />, drawerLabelStyle: { fontSize: 18, color: '#790000', } }} />
      <Drawer.Screen name="Packing Entry" component={PackingEntryList} options={{ headerShown: false, drawerIcon: () => <Image source={require('../assets/images/package_icon.png')} style={{ width: 25, height: 25 }} />, drawerLabelStyle: { fontSize: 18, color: '#790000', } }} />


    </Drawer.Navigator>
  );
};

export default DrawerNavigator;