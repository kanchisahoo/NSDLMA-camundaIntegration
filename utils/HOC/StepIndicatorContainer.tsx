import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

type StepIndicatorContainerProps = {
  activeStep: number; // 0 = BusinessType, 1 = BusinessInfo, 2 = PersonalInfo
  stepsList: any[];
};

const StepIndicatorContainer: React.FC<StepIndicatorContainerProps> = ({
  activeStep,
  stepsList,
}) => {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.stepRow}>
          {stepsList.map((step, index) => (
            <View key={index} style={styles.stepItem}>
              <TouchableOpacity activeOpacity={0.7}>
                <Text
                  style={[
                    styles.stepText,
                    // ✅ Make all previous + current steps red
                    index <= activeStep && styles.activeStepText,
                  ]}
                >
                  {index + 1}. {step}
                </Text>
              </TouchableOpacity>

              {index < stepsList.length - 1 && (
                <MaterialIcons
                  name="keyboard-arrow-right"
                  size={28}
                  color="#8A0203"
                  style={[
                    styles.arrow,
                    // ✅ Red arrow if previous step is completed
                    index < activeStep && { color: '#8B0304' },
                  ]}
                />
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default StepIndicatorContainer;

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  stepRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepText: {
    fontSize: 14,
    color: '#546881',
    fontWeight: '500',
  },
  activeStepText: {
    color: '#8B0304',
    fontWeight: '700',
  },
  arrow: {
    color: '#999',
    marginHorizontal: 4,
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 10,
  },
});
