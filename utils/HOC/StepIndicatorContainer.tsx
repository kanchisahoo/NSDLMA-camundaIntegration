import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
type RootStackParamList = {
    MerchantOnboarding: undefined;
    BusinessInfo: undefined;
    PersonalInfo: undefined;
    ProductInfo: undefined;
    BankInfo: undefined;
    CreateVPA: undefined;
    KYCDocument: undefined;
    Review: undefined;
};

type StepIndicatorContainerProps = {
    activeStep: number; // 0 = BusinessType, 1 = BusinessInfo, 2 = PersonalInfo
};

const StepIndicatorContainer: React.FC<StepIndicatorContainerProps> = ({ activeStep }) => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const steps = [
        { label: "Business Type", route: "MerchantOnboarding" },
        { label: "Business Info", route: "BusinessInfo" },
        { label: "Personal Info", route: "PersonalInfo" },
        { label: "Product Info", route: "ProductInfo" },
        { label: "Bank Info", route: "BankInfo" },
        { label: "Create VPA", route: "CreateVPA" },
        { label: "KYC Document", route: "KYCDocument" },
        { label: "Review", route: "Review" },
    ];

    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.stepRow}>
                    {steps.map((step, index) => (
                        <View key={index} style={styles.stepItem}>
                            <TouchableOpacity
                                activeOpacity={0.7}
                                onPress={() => navigation.navigate(step.route as keyof RootStackParamList)}
                            >
                                <Text
                                    style={[
                                        styles.stepText,
                                        // ✅ Make all previous + current steps red
                                        index <= activeStep && styles.activeStepText,
                                    ]}
                                >
                                    {index + 1}. {step.label}
                                </Text>
                            </TouchableOpacity>

                            {index < steps.length - 1 && (
                                <MaterialIcons name="keyboard-arrow-right" size={28} color="#8A0203" style={[
                                    styles.arrow,
                                    // ✅ Red arrow if previous step is completed
                                    index < activeStep && { color: "#8B0304" },
                                ]} />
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
        flexDirection: "row",
        justifyContent: "center",
        flexWrap: "wrap",
    },
    stepItem: {
        flexDirection: "row",
        alignItems: "center",
    },
    stepText: {
        fontSize: 14,
        color: "#546881",
        fontWeight: "500",
    },
    activeStepText: {
        color: "#8B0304",
        fontWeight: "700",
    },
    arrow: {
        color: "#999",
        marginHorizontal: 4,
    },
    scrollContent: {
        alignItems: "center",
        paddingHorizontal: 10,
    },
});
