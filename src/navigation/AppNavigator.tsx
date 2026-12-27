import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { COLORS } from '../constants/theme';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { LanguageScreen } from '../screens/LanguageScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { WeatherAssistantScreen } from '../screens/WeatherAssistantScreen';
import { BottomTabNavigator } from './BottomTabNavigator';
import { MAUSAM_NAVIGATION_THEME, type RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Top-level navigation container hosting the 4-tab navigator, language screen, and auth flow.
 */
export function AppNavigator() {
  return (
    <NavigationContainer theme={MAUSAM_NAVIGATION_THEME}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: COLORS.backgroundPrimary },
        }}
      >
        <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
        <Stack.Screen name="Language" component={LanguageScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="Assistant" component={WeatherAssistantScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
