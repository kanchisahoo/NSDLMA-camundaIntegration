import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import StepIndicatorContainer from '../utils/HOC/StepIndicatorContainer'

const KYCDocument = () => {
  return (
    <View>
     <StepIndicatorContainer activeStep={6} />
    </View>
  )
}

export default KYCDocument

const styles = StyleSheet.create({})