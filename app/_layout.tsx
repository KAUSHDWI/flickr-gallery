// app/_layout.tsx
import React, { useState } from 'react';
import { Drawer } from 'expo-router/drawer';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { RefreshProvider } from '../context/RefreshContext'; // Import RefreshProvider

// This will be a state-driven refresh function passed from the HomeScreen
let currentRefreshFunction: (() => void) | null = null;

// Custom Drawer Content
const CustomDrawerContent = (props: any) => {
  return (
    <DrawerContentScrollView {...props} contentContainerStyle={drawerStyles.drawerContentContainer}>
      <View style={drawerStyles.drawerHeaderContainer}>
        <Ionicons name="images-outline" size={40} color="#007aff" />
        <Text style={drawerStyles.drawerHeaderText}>Flickr Gallery</Text>
      </View>
      <DrawerItemList {...props} />
    </DrawerContentScrollView>
  );
};

export default function AppLayout() {
  // This state will hold the refresh function passed from HomeScreen
  const [homeScreenRefresh, setHomeScreenRefresh] = useState<(() => void) | null>(null);

  // Function to call when the header refresh button is pressed
  const handleHeaderRefresh = () => {
    if (currentRefreshFunction) {
      currentRefreshFunction();
    } else {
      console.warn("Refresh function not yet set by HomeScreen.");
      // Optionally show a toast message here: "App not ready to refresh yet."
    }
  };

  return (
    <>
      <StatusBar style="light" />
      {/* Provide the refresh function to the entire navigation tree */}
      <RefreshProvider refreshFunction={handleHeaderRefresh}>
        <Drawer
          drawerContent={(props) => <CustomDrawerContent {...props} />}
          screenOptions={{
            headerStyle: {
              backgroundColor: '#1a1a1c',
              height: 90,
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
              fontSize: 22,
            },
            drawerStyle: {
              backgroundColor: '#1f1f21',
              width: '75%',
            },
            drawerLabelStyle: {
              color: '#e0e0e0',
              fontSize: 18,
              marginLeft: -10,
            },
            drawerActiveBackgroundColor: '#3a3f4a',
            drawerActiveTintColor: '#fff',
            drawerInactiveTintColor: '#e0e0e0',
          }}
        >
          <Drawer.Screen
            name="index"
            options={{
              drawerLabel: 'Home',
              title: 'Flickr Photos', // Changed title to be shorter
              drawerIcon: ({ color, size }) => (
                <Ionicons name="home-outline" size={size} color={color} />
              ),
              headerRight: () => (
                  <Ionicons
                      name="sync-circle-outline"
                      size={30}
                      color="#007aff"
                      style={{ marginRight: 15 }}
                      onPress={handleHeaderRefresh} // Use the new handler
                  />
              ),
            }}
          />
        </Drawer>
      </RefreshProvider>
    </>
  );
}

// Store the refresh function temporarily to be accessed by headerRight
export const setGlobalRefreshFunction = (func: () => void) => {
    currentRefreshFunction = func;
};

const drawerStyles = StyleSheet.create({
  drawerContentContainer: {
    paddingTop: 0,
  },
  drawerHeaderContainer: {
    backgroundColor: '#1a1a1c',
    padding: 25,
    paddingTop: 50,
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#3a3a3c',
  },
  drawerHeaderText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#007aff',
    marginTop: 15,
    letterSpacing: 0.8,
  },
});