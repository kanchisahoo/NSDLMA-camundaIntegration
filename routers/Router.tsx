import { HeaderBackButton } from "@react-navigation/elements";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React, { useEffect, useState } from "react";
import { Platform } from "react-native";
import { useDispatch } from "react-redux";
import { persistStore } from "redux-persist";
import { store } from "../redux/store";
import SplashScreen from "../Screens/SplashScreen";
import Login from "../Screens/Login";
import Dashboard from "../Screens/Dashboard";
import Signin from "../Screens/Signin";
import ForgotPassword from "../Screens/ForgotPassword";
import ProfileDetails from "../Screens/ProfileDetails";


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
    headerStyle: {
      backgroundColor: "#13565F",

    },
    headerTintColor: "white",
    headerBackTitle: "Back",
    // backgroundColor: "#f7f6f6",

    headerLeft: (props:any) => (
      <HeaderBackButton
        {...props}
        style={{
          // marginLeft: -3,
          marginRight: Platform.OS === "android" ? -10 : 0,
        }}
      />
    ),
  };
  return (
    <>
      <NavigationContainer>
        <RootStack.Navigator screenOptions={screenOptionStyle}>
          {showSplashScreen ? (
            <RootStack.Screen
              name="SplashScreen"
              component={SplashScreen}
              options={{ headerShown: false }}
            />
          ) : null}
           <RootStack.Screen name="Signin"
            component={Signin}
            options={{ headerShown: false }}  />
          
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
        
        </RootStack.Navigator>
      </NavigationContainer>
    </>
  );
};

export default Router;
