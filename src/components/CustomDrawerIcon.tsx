import React from 'react';
import { View, Image, Text, StyleSheet, StyleProp, ViewStyle, TextStyle, ImageStyle } from 'react-native';

interface CustomDrawerIconProps {
  badgeCount: number;
  iconStyle?: StyleProp<ImageStyle>;
  badgeStyle?: StyleProp<ViewStyle>;
  badgeTextStyle?: StyleProp<TextStyle>;
}

const CustomDrawerIcon: React.FC<CustomDrawerIconProps> = ({
  badgeCount,
  iconStyle,
  badgeStyle,
  badgeTextStyle,
}) => {
  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/images/user.png')}
        style={[styles.icon, iconStyle]}
      />
      {badgeCount > 0 && (
        <View style={[styles.badge, badgeStyle]}>
          <Text style={[styles.badgeText, badgeTextStyle]}>{badgeCount}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  icon: {
    width: 25,
    height: 25,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -10,
    width: 25,
    height: 20,
    borderRadius: 15,
    backgroundColor: '#f00', // Red background for the badge
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
});

export default CustomDrawerIcon;
