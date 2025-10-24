import { Image, StyleSheet, Text, View } from 'react-native'
import React from 'react'

const SplashScreen = () => {
  return (
    <View style={{flex:1,alignItems:"center",justifyContent:"center",backgroundColor:"#ffffff"}}>
      <Image source={require("../assets/images/bank.png")} resizeMode='contain' style={{width:"90%",height:"100%"}}/>
    </View>
  )
}

export default SplashScreen

const styles = StyleSheet.create({})