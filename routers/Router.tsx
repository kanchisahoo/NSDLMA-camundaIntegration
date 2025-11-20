import { HeaderBackButton } from '@react-navigation/elements';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { TouchableOpacity } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useDispatch } from 'react-redux';
import { persistStore } from 'redux-persist';
import { store } from '../redux/store';
import Dashboard from '../Screens/Dashboard';
import ForgotPassword from '../Screens/ForgotPassword';
import ProfileDetails from '../Screens/ProfileDetails';
import SelfOnboarding from '../Screens/SelfOnboarding';
import Signin from '../Screens/Signin';
import SplashScreen from '../Screens/SplashScreen';

const Router = () => {
  const dispatch = useDispatch();

  const [showSplashScreen, setShowSplashScreen] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setShowSplashScreen(false);
    }, 3300);
  }, []);

  let persistor = persistStore(store);
  const RootStack = createNativeStackNavigator();
  const screenOptionStyle = {
    headerStyle: {},
    // headerTintColor: "white",
    // headerBackTitle: "Back",
    // backgroundColor: "#f7f6f6",

    headerLeft: (props: any) => (
      <HeaderBackButton
        {...props}
        style={
          {
            // marginLeft: -3,
            // marginRight: Platform.OS === "android" ? -10 : 0,
          }
        }
      />
    ),
  };
  return (
    <>
      <NavigationContainer>
        <RootStack.Navigator
        // screenOptions={screenOptionStyle}
        >
          {showSplashScreen ? (
            <RootStack.Screen
              name="SplashScreen"
              component={SplashScreen}
              options={{ headerShown: false }}
            />
          ) : null}
          <RootStack.Screen
            name="Signin"
            component={Signin}
            options={{ headerShown: false }}
          />

          <RootStack.Screen
            name="forgotPassword"
            component={ForgotPassword}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="Dashboard"
            component={Dashboard}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="ProfileDetails"
            component={ProfileDetails}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="SelfOnboarding"
            component={SelfOnboarding}
            options={({ navigation }) => ({
              headerTitle: 'Merchant Onboarding',
              headerTitleAlign: 'center', // centers the title
              headerTitleStyle: {
                fontSize: 22,
                fontWeight: '500',
              },
              headerLeft: () => (
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  style={{ paddingHorizontal: 10 }}
                >
                  <MaterialIcons
                    name="keyboard-arrow-left"
                    size={28}
                    color="#000"
                  />
                </TouchableOpacity>
              ),
            })}
          />
         
        </RootStack.Navigator>
      </NavigationContainer>
    </>
  );
};

export default Router;
