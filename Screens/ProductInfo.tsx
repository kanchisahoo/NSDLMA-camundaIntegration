import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import StepIndicatorContainer from '../utils/HOC/StepIndicatorContainer'

const ProductInfo = () => {
  return (
    <View>
    <StepIndicatorContainer activeStep={3} />
    </View>
  )
}

export default ProductInfo

const styles = StyleSheet.create({})