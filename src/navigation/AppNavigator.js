import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import MetricsScreen from '../screens/MetricsScreen';
import EmergencyScreen from '../screens/EmergencyScreen';
import RemindersScreen from '../screens/RemindersScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const HealthTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#00D4FF',
    background: '#121212',
    card: '#1E1E1E',
    text: '#FFFFFF',
    border: '#2C2C2C',
    notification: '#FF3B30',
  },
};

export default function AppNavigator() {
  return (
    <NavigationContainer theme={HealthTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: '#1E1E1E' },
          headerTitleStyle: { color: '#FFF' },
          tabBarActiveTintColor: '#00D4FF',
          tabBarInactiveTintColor: '#888',
          tabBarStyle: { backgroundColor: '#1E1E1E', borderTopColor: '#2C2C2C' },
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;
            if (route.name === 'Home') iconName = focused ? 'home-heart' : 'home-heart';
            else if (route.name === 'Metrics') iconName = focused ? 'chart-box' : 'chart-box-outline';
            else if (route.name === 'Emergency') iconName = focused ? 'alert-octagon' : 'alert-octagon-outline';
            else if (route.name === 'Reminders') iconName = focused ? 'pill' : 'pill';
            else if (route.name === 'Profile') iconName = focused ? 'account-circle' : 'account-circle-outline';
            
            return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Dashboard' }} />
        <Tab.Screen name="Metrics" component={MetricsScreen} options={{ title: 'Vitals' }} />
        <Tab.Screen name="Emergency" component={EmergencyScreen} options={{ title: 'SOS' }} />
        <Tab.Screen name="Reminders" component={RemindersScreen} options={{ title: 'Meds' }} />
        <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
