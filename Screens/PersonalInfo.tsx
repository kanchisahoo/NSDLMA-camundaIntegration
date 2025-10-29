import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import StepIndicatorContainer from '../utils/HOC/StepIndicatorContainer'

const PersonalInfo = () => {
  return (
    <View>
     <StepIndicatorContainer activeStep={2} />
    </View>
  )
}

export default PersonalInfo

const styles = StyleSheet.create({})