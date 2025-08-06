import React from 'react';
import AppNavigator from './src/navigation/AppNavigator';
import './src/firebase/BackgroundMessageHandler';
import { Text, TextInput } from 'react-native';

const App: React.FC = () => {
  (Text as any).defaultProps = (Text as any).defaultProps || {};
  (Text as any).defaultProps.allowFontScaling = false;
  
  (TextInput as any).defaultProps = (TextInput as any).defaultProps || {};
  (TextInput as any).defaultProps.allowFontScaling = false;
  return <AppNavigator />;
};

export default App;
