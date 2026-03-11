import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { setTokenGetter } from '../services/api';

// Auth screens
import WelcomeScreen              from '../../WelcomeScreen';
import LoginScreen                from '../screens/auth/LoginScreen';
import RegisterScreen             from '../screens/auth/RegisterScreen';
import ConfirmScreen              from '../screens/auth/ConfirmScreen';
import ManagerWelcomeScreen       from '../screens/manager/ManagerWelcomeScreen';
import ManagerLoginScreen         from '../screens/manager/ManagerLoginScreen';
import ManagerRegisterScreen      from '../screens/manager/ManagerRegisterScreen';
import ShopApplicationScreen      from '../screens/manager/ShopApplicationScreen';
import ApplicationSubmittedScreen from '../screens/manager/ApplicationSubmittedScreen';

// App screens
import MapScreen                   from '../../MapScreen';
import ShiftDetail                 from '../screens/barista/ShiftDetail';
import BaristaOnboardingScreen     from '../screens/barista/BaristaOnboardingScreen';
import ManagerDashboardScreen      from '../screens/manager/ManagerDashboardScreen';
import ShiftApplicationsScreen     from '../screens/manager/ShiftApplicationsScreen';
import RosterApplicationsScreen    from '../screens/manager/RosterApplicationsScreen';
import CreateShiftScreen           from '../screens/manager/CreateShiftScreen';
import CreateShopScreen            from '../screens/manager/CreateShopScreen';
import ShopDetailScreen            from '../screens/barista/ShopDetailScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { profile, baristaProfile, loading, getToken } = useAuth();

  setTokenGetter(getToken);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Barista logged in but hasn't completed profile yet
  const needsOnboarding = profile?.role === 'barista' && !baristaProfile;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!profile ? (
          <>
            <Stack.Screen name="Welcome"              component={WelcomeScreen} />
            <Stack.Screen name="Login"                component={LoginScreen} />
            <Stack.Screen name="Register"             component={RegisterScreen} />
            <Stack.Screen name="Confirm"              component={ConfirmScreen} />
            <Stack.Screen name="ManagerWelcome"       component={ManagerWelcomeScreen} />
            <Stack.Screen name="ManagerLogin"         component={ManagerLoginScreen} />
            <Stack.Screen name="ManagerRegister"      component={ManagerRegisterScreen} />
            <Stack.Screen name="ShopApplication"      component={ShopApplicationScreen} />
            <Stack.Screen name="ApplicationSubmitted" component={ApplicationSubmittedScreen} />
          </>
        ) : needsOnboarding ? (
          <Stack.Screen name="BaristaOnboarding" component={BaristaOnboardingScreen} />
        ) : profile?.role === 'manager' ? (
          <>
            <Stack.Screen name="ManagerDashboard"      component={ManagerDashboardScreen} />
            <Stack.Screen name="ShiftApplications"     component={ShiftApplicationsScreen} />
            <Stack.Screen name="RosterApplications"    component={RosterApplicationsScreen} />
            <Stack.Screen name="CreateShift"           component={CreateShiftScreen} />
            <Stack.Screen name="CreateShop"            component={CreateShopScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Map"         component={MapScreen} />
            <Stack.Screen name="ShopDetail"  component={ShopDetailScreen} />
            <Stack.Screen name="ShiftDetail" component={ShiftDetail} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
