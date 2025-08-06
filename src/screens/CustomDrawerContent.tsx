import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert, ImageBackground } from 'react-native';
import { DrawerContentScrollView, DrawerItemList, useDrawerStatus } from '@react-navigation/drawer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions, DrawerActions, useFocusEffect, useNavigation } from '@react-navigation/native';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { Spinner } from '@gluestack-ui/themed';

const CustomDrawerContent = (props: any) => {
  const navigation = useNavigation();
  const drawerStatus = useDrawerStatus();
  const [profileName, setProfileName] = useState('');
  const [profileImage, setProfileImage] = useState<any>('');
  const [dialogVisibleHS, setDialogVisibleHS] = useState(false);
  const [dialogMsgHS, setDialogMsgHS] = useState<string>('');
  const [dialogTitleHS, setDialogTitleHS] = useState<string>('');
  const [dialogLogoutFlag, setdialogLogoutFlag] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {
      init();
    }, [])
  );

  useEffect(() => {
    if (drawerStatus === 'open') {
      init();
    }
  }, [drawerStatus]);

  async function init() {
    try {
      console.log('init function')
      setProfileName(await AsyncStorage.getItem('username') || '');
      const profile_image = await AsyncStorage.getItem('profile_image');
      console.log('profile_image ', profile_image);
      if (profile_image && profile_image.trim() !== "") {
        setProfileImage({ uri: profile_image });
      } else {
        //setProfileImage(require('../assets/images/profile.png'));
      }
    } catch (error) {
      console.error('Error retrieving data from AsyncStorage:', error);
    }
  }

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

  return (
    <View style={styles.container}>
      {/* Drawer Header */}
      <View style={styles.header}>
        <View
          style={styles.backgroundImage}
        >
          <Image source={profileImage} style={styles.profileImage} />
          <Text style={styles.profileName}>{profileName}</Text>
        </View>
      </View>

      {/* Drawer Content */}
      <DrawerContentScrollView {...props} contentContainerStyle={styles.drawerContent}>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* Divider Between Drawer Content and Footer */}
      <View style={styles.divider} />

      {/* Fixed Footer */}
      <View style={styles.footer}>
        <View style={styles.buttonContainer}>
          <View></View>


          <TouchableOpacity style={styles.logoutButton} onPress={handleLogoutClick}>
            <Image source={require('../assets/images/logout.png')} style={styles.icon} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading && (
        <View style={styles.spinnerContainer}>
          <Spinner size="large" color="#FAA926" />
        </View>
      )}

      <ConfirmationDialog
        visible={dialogVisibleHS}
        title={dialogTitleHS}
        message={dialogMsgHS}
        onCancel={handleCancelHS}
        onConfirm={handleConfirmHS}
      />

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between', // Ensures footer stays at the bottom
  },
  header: {
    alignItems: 'center',
  },
  backgroundImage: {
    width: '100%',
    height: 200, // Adjust height as needed
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#790000',
    overflow: 'hidden', // Ensures content is clipped to the rounded corners
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginBottom: 5,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  drawerContent: {
    flexGrow: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  footer: {
    padding: 10,
    backgroundColor: '#FFF',
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    justifyContent: 'space-between', // Space between Logout and My Punch buttons
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  logoutText: {
    marginLeft: 12,
    fontSize: 18,
    fontWeight: 'bold',

  },
  punchButton: {
    padding: 10,
    backgroundColor: '#6C4EFF',
    alignItems: 'center',
    borderRadius: 10,
  },
  punchText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  icon: {
    width: 20,
    height: 20,
    tintColor: '#790000',
  },
  spinnerContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }],
    zIndex: 20,
  },
});

export default CustomDrawerContent;
