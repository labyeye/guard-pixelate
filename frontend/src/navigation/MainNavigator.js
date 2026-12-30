import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import FaceScanScreen from '../screens/face/FaceScanScreen';
import VerificationScreen from '../screens/face/VerificationScreen';
import SuccessScreen from '../screens/face/SuccessScreen';
import FailureScreen from '../screens/face/FailureScreen';
import ManualSearchScreen from '../screens/face/ManualSearchScreen';
import PickupHistoryScreen from '../screens/pickup/PickupHistoryScreen';
import PickupDetailsScreen from '../screens/pickup/PickupDetailsScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import StudentsListScreen from '../screens/students/StudentsListScreen';
import AddStudentScreen from '../screens/students/AddStudentScreen';
import ParentsListScreen from '../screens/parents/ParentsListScreen';

const Stack = createNativeStackNavigator();

export default function MainNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="FaceScan" component={FaceScanScreen} />
      <Stack.Screen name="Verification" component={VerificationScreen} />
      <Stack.Screen name="Success" component={SuccessScreen} />
      <Stack.Screen name="Failure" component={FailureScreen} />
      <Stack.Screen name="ManualSearch" component={ManualSearchScreen} />
      <Stack.Screen name="PickupHistory" component={PickupHistoryScreen} />
      <Stack.Screen name="PickupDetails" component={PickupDetailsScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="StudentsList" component={StudentsListScreen} />
      <Stack.Screen name="AddStudent" component={AddStudentScreen} />
      <Stack.Screen name="ParentsList" component={ParentsListScreen} />
    </Stack.Navigator>
  );
}
