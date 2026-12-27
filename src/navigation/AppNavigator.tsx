import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useTheme } from '../context/ThemeContext';
import { FamilyDashboardScreen } from '../screens/FamilyDashboardScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { GoldenHourScreen } from '../screens/GoldenHourScreen';
import { LanguageScreen } from '../screens/LanguageScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { TravelPlannerScreen } from '../screens/TravelPlannerScreen';
import { WeatherAssistantScreen } from '../screens/WeatherAssistantScreen';
import { WeatherCalendarScreen } from '../screens/WeatherCalendarScreen';
import { WeatherJournalScreen } from '../screens/WeatherJournalScreen';
import { BottomTabNavigator } from './BottomTabNavigator';
import { buildNavigationTheme, type RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Top-level navigation container hosting the 4-tab navigator, travel planner, assistant, language, and auth flow.
 */
export function AppNavigator() {
  const { resolvedScheme, colors } = useTheme();
  const navTheme = buildNavigationTheme(resolvedScheme);

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.backgroundPrimary },
        }}
      >
        <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
        <Stack.Screen name="Language" component={LanguageScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="Assistant" component={WeatherAssistantScreen} />
        <Stack.Screen name="TravelPlanner" component={TravelPlannerScreen} />
        <Stack.Screen name="WeatherCalendar" component={WeatherCalendarScreen} />
        <Stack.Screen name="GoldenHour" component={GoldenHourScreen} />
        <Stack.Screen name="WeatherJournal" component={WeatherJournalScreen} />
        <Stack.Screen name="FamilyDashboard" component={FamilyDashboardScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
