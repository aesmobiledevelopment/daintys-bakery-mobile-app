import { Dimensions } from 'react-native';

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

// You can export these constants to use them in other components
export { windowWidth, windowHeight };
