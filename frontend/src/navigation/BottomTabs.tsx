import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import PoliciesScreen from '../screens/PoliciesScreen';
import ClaimsScreen from '../screens/ClaimsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import TriggerScreen from '../screens/TriggerScreen';
import PremiumScreen from '../screens/PremiumScreen'; // ✅ ADD THIS

const Tab = createBottomTabNavigator();

export default function BottomTabs({ setIsLoggedIn }: any) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: '#0B0F1A', borderTopWidth: 0 },
        tabBarActiveTintColor: '#4CAF50',
        tabBarInactiveTintColor: '#aaa',
        tabBarIcon: ({ color, size }) => {
          let iconName: any;

          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Policies') iconName = 'document-text';
          else if (route.name === 'Claims') iconName = 'cash';
          else if (route.name === 'Profile') iconName = 'person';
          else if (route.name === 'Premium') iconName = 'star'; // ✅ ADD ICON
          else if (route.name === 'Trigger') iconName = 'flash';

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      {/* Home */}
      <Tab.Screen name="Home">
        {(props) => <HomeScreen {...props} setIsLoggedIn={setIsLoggedIn} />}
      </Tab.Screen>

      {/* Policies */}
      <Tab.Screen name="Policies" component={PoliciesScreen} />

      {/* Claims */}
      {/* <Tab.Screen name="Claims" component={ClaimsScreen} /> */}

      {/* Premium ✅ */}
      <Tab.Screen name="Premium" component={PremiumScreen} />

      {/* Trigger (for testing) */}
      <Tab.Screen name="Trigger" component={TriggerScreen} />
      
      {/* Profile */}
      <Tab.Screen name="Profile" component={ProfileScreen} />


    </Tab.Navigator>
  );
}