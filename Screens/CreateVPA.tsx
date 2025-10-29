import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import StepIndicatorContainer from '../utils/HOC/StepIndicatorContainer'

const CreateVPA = () => {
  return (
    <View>
   <StepIndicatorContainer activeStep={5} />
    </View>
  )
}

export default CreateVPA

const styles = StyleSheet.create({})