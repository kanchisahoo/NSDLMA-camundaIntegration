import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import StepIndicatorContainer from '../utils/HOC/StepIndicatorContainer'

const BankInfo = () => {
  return (
    <View>
      <StepIndicatorContainer activeStep={4} />
    </View>
  )
}

export default BankInfo

const styles = StyleSheet.create({})