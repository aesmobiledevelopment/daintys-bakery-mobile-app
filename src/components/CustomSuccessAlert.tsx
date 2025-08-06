import React, { useEffect, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Animated, Dimensions, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation hook
import FastImage from 'react-native-fast-image';

interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
  navigateTo?: string; // Optional navigation route
}

const CustomSuccessAlert: React.FC<CustomAlertProps> = ({ visible, title, message, onClose, navigateTo }) => {
  const navigation = useNavigation(); // Get the navigation object
  const translateYAnim = useRef(new Animated.Value(Dimensions.get('window').height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  let before = '';
  let boldText = '';
  let after = '';

  const match = message.match(/^(.*)<b>(.*?)<\/b>(.*)$/);
  if (match) {
    [, before, boldText, after] = match;
  } else {
    before = message;
  }


  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(translateYAnim, {
          toValue: 0,
          useNativeDriver: true,
          speed: 12,
          bounciness: 6,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(translateYAnim, {
          toValue: Dimensions.get('window').height,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, translateYAnim, fadeAnim]);

  const handleClose = () => {
    onClose();
    if (navigateTo) {
      navigation.navigate(navigateTo); // Navigate to the specified screen if provided
    }
  };

  if (!visible) return null;

  return (
    <Modal transparent={true} visible={visible} animationType="none">
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <Animated.View style={[styles.alertContainer, { transform: [{ translateY: translateYAnim }] }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <View style={{ flex: 1 }} />
            <TouchableOpacity onPress={handleClose}>
              <Image
                source={require('../assets/images/grey_cancel.png')}
                style={{
                  width: 20,
                  height: 20,
                  resizeMode: 'contain',
                }}
              />
            </TouchableOpacity>
          </View>
          <FastImage
            source={require('../assets/images/success.png')}
            style={styles.calIcon}
            resizeMode={FastImage.resizeMode.contain}
          />
          {title === 'Post Rejected' ?
            <Text style={styles.rejectedMessage}>{title}</Text> :
            <Text style={styles.successMessage}>{title}</Text>}
          {/* <Text style={styles.successMessage}>Success</Text> */}
          {/* <Text style={styles.successMessage}>{title}</Text> */}
          {/* <Text style={styles.alertMessage}>{message}</Text> */}
          <Text style={styles.alertMessage}>
            {before}
            <Text style={{ color: '#171717', fontWeight: '500' }}>{boldText}</Text>
            {after}
          </Text>
          <TouchableOpacity style={styles.button} onPress={handleClose}>
            <Text style={styles.buttonText}>Continue</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertContainer: {
    width: 330,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    elevation: 5,
    alignItems: 'center',
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  alertMessage: {
    marginBottom: 20,
    fontSize: 14,
    textAlign: 'center',
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: '#FAA926',
    borderRadius: 5,
    alignItems: 'center',
    width: '100%',
  },
  buttonText: {
    color: '#4B0E0B',
    fontSize: 16,
    fontWeight: 'bold',
  },
  calIcon: {
    width: 80,
    height: 80,
    marginTop: 5,
  },
  successMessage: {
    marginBottom: 5,
    fontSize: 24,
    textAlign: 'center',
    color: '#00A86B',
    fontWeight: 'bold',
  },
  rejectedMessage: {
    marginBottom: 3,
    fontSize: 24,
    textAlign: 'center',
    color: '#E63946',
    fontWeight: 'bold',
  },
});

export default CustomSuccessAlert;
