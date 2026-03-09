import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { setTokenGetter } from '../services/api';

// Auth screens
import WelcomeScreen  from '../../WelcomeScreen';
import LoginScreen    from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ConfirmScreen  from '../screens/auth/ConfirmScreen';

// App screens
import MapScreen    from '../../MapScreen';
import ShiftDetail  from '../screens/barista/ShiftDetail';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { profile, loading, getToken } = useAuth();

  // Wire JWT getter into API client
  setTokenGetter(getToken);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!profile ? (
          // ── Unauthenticated ──────────────────────────────────────────────
          <>
            <Stack.Screen name="Welcome"  component={WelcomeScreen} />
            <Stack.Screen name="Login"    component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="Confirm"  component={ConfirmScreen} />
          </>
        ) : (
          // ── Authenticated ────────────────────────────────────────────────
          <>
            <Stack.Screen name="Map"         component={MapScreen} />
            <Stack.Screen name="ShiftDetail" component={ShiftDetail} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
