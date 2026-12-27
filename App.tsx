import './src/i18n';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from './src/context/AuthContext';
import { LanguageProvider } from './src/context/LanguageContext';
import { PersonalizationProvider } from './src/context/PersonalizationContext';
import { WeatherProvider } from './src/context/WeatherContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <PersonalizationProvider>
          <AuthProvider>
            <WeatherProvider>
              <AppNavigator />
            </WeatherProvider>
          </AuthProvider>
        </PersonalizationProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
