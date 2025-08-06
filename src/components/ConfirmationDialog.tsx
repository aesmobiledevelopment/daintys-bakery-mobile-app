import React, { useEffect, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';

interface ConfirmationDialogProps {
  visible: boolean;
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  visible,
  title,
  message,
  onCancel,
  onConfirm
}) => {
  const translateY = useRef(new Animated.Value(300)).current; // Start off-screen to the bottom

  useEffect(() => {
    if (visible) {
      Animated.spring(translateY, {
        toValue: 0, // Slide to the center
        useNativeDriver: true,
      }).start();
    } else {
      Animated.spring(translateY, {
        toValue: 300, // Slide back off-screen to the bottom
        useNativeDriver: true,
      }).start();
    }
  }, [visible, translateY]);

  return (
    <Modal transparent={true} visible={visible} animationType="none">
      <View style={styles.overlay}>
        <Animated.View style={[styles.dialogContainer, { transform: [{ translateY }] }]}>
          <Text style={styles.dialogTitle}>{title}</Text>
          <Text style={styles.dialogMessage}>{message}</Text>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelButtonText}>CANCEL</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={onConfirm}>
              <Text style={styles.confirmButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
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
  dialogContainer: {
    width: 300,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    borderWidth: 2,
    borderColor: '#000',
  },
  dialogTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#000',//71D361
  },
  dialogMessage: {
    marginBottom: 20,
    fontSize: 16,
    textAlign: 'center',
    color: '#333',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginRight: 5,
    backgroundColor: '#3F3F3F',
    borderRadius: 5,
    elevation: 2,
    flex: 1,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    //fontWeight: 'bold',
    fontWeight: '400',
    textAlign: 'center',
  },
  confirmButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#790000',
    borderRadius: 5,
    elevation: 2,
    flex: 1,
    marginLeft:5,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    //fontWeight: 'bold',
    fontWeight: '400',
    textAlign: 'center',
  },
});

export default ConfirmationDialog;
