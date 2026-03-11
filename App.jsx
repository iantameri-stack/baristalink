import { getRandomValues } from 'expo-crypto';
if (!global.crypto) global.crypto = {};
global.crypto.getRandomValues = getRandomValues;
import 'react-native-gesture-handler';
import { registerRootComponent } from 'expo';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider }       from 'react-native-safe-area-context';
import { StatusBar }              from 'react-native';
import { useFonts,
  Nunito_400Regular, Nunito_500Medium,
  Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect }     from 'react';

import { AuthProvider } from './src/context/AuthContext';
import RootNavigator    from './src/navigation';

SplashScreen.preventAutoHideAsync();

function App() {
  const [fontsLoaded] = useFonts({
    Nunito:          Nunito_400Regular,
    NunitoMedium:    Nunito_500Medium,
    NunitoSemiBold:  Nunito_600SemiBold,
    NunitoBold:      Nunito_700Bold,
    NunitoExtraBold: Nunito_800ExtraBold,
    DMSans:          DMSans_400Regular,
    DMSansMedium:    DMSans_500Medium,
    DMSansBold:      DMSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

registerRootComponent(App);
