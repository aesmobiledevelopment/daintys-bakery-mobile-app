
import React from 'react';
import { TouchableOpacity, Image, StyleSheet, View } from 'react-native';

const FloatingButton = ({ onPress }) => {
  return (
    <View style={styles.fabContainer}>
      <TouchableOpacity onPress={onPress} style={styles.fab}>
        <Image
          source={require('../assets/images/home.png')} // Replace with your FAB icon
          style={styles.fabIcon}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  fabContainer: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    zIndex: 1, // Ensure it stays above the tab bar
  },
  fab: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#6200ee', // Or any color you want for the background
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabIcon: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
});

export default FloatingButton;
