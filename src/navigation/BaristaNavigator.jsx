// mobile/src/navigation/BaristaNavigator.jsx
// iPad: sidebar drawer | iPhone/Android: bottom tabs

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator }    from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View, StyleSheet } from 'react-native';
import { colors, font, spacing } from '../utils/theme';
import { isIPad, platformShadow } from '../utils/platform';

import MapScreen           from '../screens/barista/MapScreen';
import ShiftDetailScreen   from '../screens/barista/ShiftDetail';

const Tab    = createBottomTabNavigator();
const Drawer = createDrawerNavigator();
const Stack  = createNativeStackNavigator();

const headerOpts = {
  headerStyle:      { backgroundColor: colors.bg || '#fdfaf6' },
  headerTintColor:  colors.brand[500],
  headerTitleStyle: { fontWeight: 'bold' },
  headerShadowVisible: false,
};

const tabIcon = (emoji) => ({ color }) => (
  <Text style={{ fontSize: 20, opacity: color === colors.brand[400] ? 1 : 0.45 }}>{emoji}</Text>
);

function MapStack() {
  return (
    <Stack.Navigator screenOptions={headerOpts}>
      <Stack.Screen name="MapHome"     component={MapScreen}         options={{ title: 'Find Shifts' }} />
      <Stack.Screen name="ShiftDetail" component={ShiftDetailScreen} options={{ title: 'Shift Details' }} />
    </Stack.Navigator>
  );
}

// ── iPhone & Android: Bottom Tabs ─────────────────────────────
function PhoneTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.gray?.[200] || '#e5e7eb',
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
          ...platformShadow('md'),
        },
        tabBarActiveTintColor:   colors.brand[500],
        tabBarInactiveTintColor: colors.gray?.[400] || '#9ca3af',
        tabBarLabelStyle: {
          fontSize: font.sizes.xs,
          fontWeight: 'bold',
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen name="Map" component={MapStack} options={{ title: 'Map', tabBarIcon: tabIcon('🗺️') }} />
    </Tab.Navigator>
  );
}

// ── iPad: Side Drawer ────────────────────────────────────────
function IPadDrawer() {
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerType:              'permanent',
        drawerStyle:             styles.drawer,
        drawerActiveTintColor:   colors.brand[500],
        drawerInactiveTintColor: colors.gray?.[500] || '#6b7280',
        drawerActiveBackgroundColor: colors.brand[50],
        drawerLabelStyle:        { fontSize: font.sizes.md, fontWeight: 'bold' },
        headerStyle:             { backgroundColor: colors.bg || '#fdfaf6' },
        headerShadowVisible:     false,
      }}
    >
      <Drawer.Screen name="Map" component={MapStack} options={{ title: '🗺️  Find Shifts' }} />
    </Drawer.Navigator>
  );
}

export default function BaristaNavigator() {
  return isIPad ? <IPadDrawer /> : <PhoneTabs />;
}

const styles = StyleSheet.create({
  drawer: {
    width: 260,
    backgroundColor: colors.white,
    borderRightWidth: 1,
    borderRightColor: colors.gray?.[200] || '#e5e7eb',
    paddingTop: spacing.xl,
  },
});
