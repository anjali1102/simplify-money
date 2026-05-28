import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import Home from './screens/Home';
import Details from './screens/Details';

export const RootStack = createNativeStackNavigator<RootStackParamList>({
  screens: {
    Home: {
      screen: Home,
      options: {
        title: 'Live Metal Prices',
      },
    },
    Details: {
      screen: Details,
      options: {
        title: 'Metal Details',
      },
      linking: {
        path: 'details',
        parse: {
          metal: (val) => JSON.parse(decodeURIComponent(val)),
        },
        stringify: {
          metal: (val) => encodeURIComponent(JSON.stringify(val)),
        },
      },
    },
  },
});