import React, { useCallback, useEffect, useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    Modal,
    ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import StepIndicatorContainer from "../utils/HOC/StepIndicatorContainer";
import { decryptResponse, encryptRequest } from "../utils/HOC/EncryptionDecreyption";
import { completeTaskApi, getformSchemaApi, startProcessInstanceApi } from "../APIFolder/EndpointHandler";
import { useDispatch, useSelector } from "react-redux";
import { setActiveUserTaskKey, setCompleteTask, setGetFormSchema, setStartProcessInstance } from "../redux/LoginReducer";
import { useFocusEffect } from "@react-navigation/native";

type RootStackParamList = {
    BusinessType: undefined;
    BusinessInfo: undefined;
};

type BusinessTypeScreenProps = {
    navigation: NativeStackNavigationProp<RootStackParamList, "BusinessType">;
};


const BusinessTypeScreen: React.FC<BusinessTypeScreenProps> = ({ navigation }) => {
    // const [selectedType, setSelectedType] = useState<string>("Sole proprietor");
    const [selectedType, setSelectedType] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch()
    const secretKey = 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU=';
    const loginToken = useSelector((state: any) => state.login.loginToken);
    const [startProcessInstanceKey, setStartProcessInstanceKey] = useState("")
    const startProcessInstance = useSelector((state: any) => state.login.startProcessInstance)
    const getFormSchema = useSelector((state: any) => state.login.getFormSchema)
    const completedTask = useSelector((state: any) => state.login.completedTask)
    const previousTaskKey = useSelector((state: any) => state.login.previousTaskKey);
    const components = getFormSchema?.form?.components[0]?.components || getFormSchema || [];
    console.log(getFormSchema?.form?.components[0]?.components, "getFormschemaa")

    // Get the "html" heading and "select" field dynamically
    const headingComponent = components.find((comp: any) => comp.type === "html");
    const selectComponent = components.find((comp: any) => comp.type === "select");
    const buttons = components.filter((comp: any) => comp.type === "button");


    useEffect(() => {
        if (selectComponent?.values?.length) {
            // Set default selected value
            setSelectedType(selectComponent.values[0].label);
        }
    }, [selectComponent]);
    useEffect(() => {
        // When entering the screen, set the start process key
        if (startProcessInstance?.length > 0) {
            dispatch(setActiveUserTaskKey(startProcessInstance[0]?.userTaskKey));
        }
    }, []);
    const renderHeading = () => {
        if (headingComponent?.content) {
            const textOnly = headingComponent.content
                .replace(/<[^>]+>/g, "") // strip HTML tags
                .trim();
            return <Text style={styles.sectionTitle}>{textOnly}</Text>;
        }
        return null;
    };

    const handleButtonPress = (action: string) => {
        if (action === "reset") {
            navigation.goBack();
            // dispatch(setActiveUserTaskKey(""))
        } else if (action === "submit") {
            // navigation.navigate("BusinessInfo");
            completeTaskApiCall()
        }
    };


    const completeTaskApiCall = async () => {
        setLoading(true)
        if (!loginToken) {
            Alert.alert("Error", "No auth token available. Please login first.");
            return;
        }

        const requestBody = {}
        const encryptedBody = encryptRequest(JSON.stringify(requestBody), secretKey);
        console.log(encryptedBody, "encrypted")
        const response = await completeTaskApi(
            `https://api-stage.txninfra.com/encrStage/nsdlma/camunda/completeTask/${previousTaskKey}`,
            {
                RequestData: encryptedBody
            },
            {
                Authorization: loginToken
            }
        );

        if (response.success) {
            console.log("completeTask Success:", response.data);
            // dispatch(set)
            // Alert.alert("Success", "getformschema called successfully!");
            const completedTaskResponse = response.data.ResponseData
            const decreyptedCompleteTaskResponse: any = decryptResponse(
                completedTaskResponse,
                secretKey,
            );
            const completeTaskResult = JSON.parse(decreyptedCompleteTaskResponse);
            console.log(completeTaskResult, "resulttt")
            const completeTaskKey = completeTaskResult?.items?.userTasks[0]?.userTaskKey
            dispatch(setActiveUserTaskKey(completeTaskKey));
            dispatch(setCompleteTask(completeTaskResult))
            setLoading(false)
            // navigation.navigate("Dashboard" as never)
            navigation.navigate("BusinessInfo" as never)

        } else {
            console.log("completeTask Failed:", response.error);
            Alert.alert("Error", response.error);
            setLoading(false)
        }
    }
useFocusEffect(
  useCallback(() => {
    if (startProcessInstance?.[0]?.userTaskKey) {
      // 🔥 Reset to the valid (previous) key whenever this screen comes back in focus
    //   dispatch(setActiveUserTaskKey(startInstance[0].userTaskKey));
    getFormApiCall()
    }
  }, [startProcessInstance])
);
 const getFormApiCall = async () => {
        setLoading(true)
        if (!loginToken) {
            Alert.alert("Error", "No auth token available. Please login first.");
            return;
        }

        const requestBody = {}
        const encryptedBody = encryptRequest(JSON.stringify(requestBody), secretKey);
        console.log(encryptedBody, "encrypted")
        const response = await getformSchemaApi(
            `https://api-stage.txninfra.com/encrStage/nsdlma/camunda/getFormSchema/${previousTaskKey}`,
            {
                RequestData: encryptedBody
            },
            {
                Authorization: loginToken
            }
        );

        if (response.success) {
            console.log("getformschema Success:", response.data);
            // dispatch(set)
            // Alert.alert("Success", "getformschema called successfully!");
            const getFormSchemaResponse = response.data.ResponseData
            const decreyptedGetformSchemaResponse: any = decryptResponse(
                getFormSchemaResponse,
                secretKey,
            );
            const getFormSchemaResult = JSON.parse(decreyptedGetformSchemaResponse);
            console.log(getFormSchemaResult, "resulttt")
            dispatch(setGetFormSchema(getFormSchemaResult))
            setLoading(false)


        } else {
            console.log("getformschema Failed:", response.error);
            Alert.alert("Error", response.error);
            setLoading(false)
        }
    }
    return (
        <>
            {loading ? (
                <Modal transparent={true} visible={loading} animationType="fade">
                    <View style={styles.loaderContainer}>
                        <View style={styles.loaderView}>
                            <ActivityIndicator size="large" color="#000" />
                            <Text style={styles.loaderText}>Please Wait...</Text>
                        </View>
                    </View>
                </Modal>
            ) : (
                <View style={styles.container}>

                    <StepIndicatorContainer activeStep={0} />

                    {/* Business Type Section */}
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* <Text style={styles.sectionTitle}>Business Entity Type</Text> */}
                        {renderHeading()}
                        {/* Dynamic Select Field as Radio Buttons */}
                        {selectComponent?.values?.length ? (
                            <View style={styles.radioContainer}>
                                {selectComponent.values.map((option: any) => (
                                    <TouchableOpacity
                                        key={option.value}
                                        style={styles.radioItem}
                                        onPress={() => setSelectedType(option.label)}
                                        activeOpacity={0.7}
                                    >
                                        <Icon
                                            name={
                                                selectedType === option.label
                                                    ? "radiobox-marked"
                                                    : "radiobox-blank"
                                            }
                                            size={22}
                                            color={selectedType === option.label ? "#b30000" : "#888"}
                                        />
                                        <Text style={styles.radioLabel}>{option.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        ) : (
                            <Text style={styles.noOptionsText}>No options available</Text>
                        )}

                    </ScrollView>

                    {/* Dynamic Buttons */}
                    <View style={styles.buttonRow}>
                        {buttons.map((btn: any) => (
                            <TouchableOpacity
                                key={btn.id}
                                style={[
                                    styles.button,
                                    btn.action === "reset"
                                        ? styles.backButton
                                        : styles.continueButton,
                                ]}
                                onPress={() => handleButtonPress(btn.action)}
                            >
                                <Text
                                    style={
                                        btn.action === "reset"
                                            ? styles.backText
                                            : styles.continueText
                                    }
                                >
                                    {btn.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            )}
        </>
    );
};

export default BusinessTypeScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
        paddingHorizontal: 20,
        paddingTop: 16,
    },
    headerText: {
        fontSize: 18,
        fontWeight: "600",
        textAlign: "center",
        marginBottom: 10,
    },
    stepContainer: {
        // alignItems: "center",
        marginBottom: 20,
    },
    stepText: {
        fontSize: 14,
        color: "#666",
        fontWeight: "500"
    },
    activeStep: {
        color: "#b30000",
        fontWeight: "600",
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "500",
        marginBottom: 10,
        color: "#1D242D"
    },
    radioContainer: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 12,
        paddingVertical: 8,
        paddingHorizontal: 10,
    },
    radioItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 8,
    },
    radioLabel: {
        fontSize: 14,
        color: "#546881",
        marginLeft: 8,
    },
    buttonRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 20,
        marginBottom: 10,
    },
    button: {
        flex: 1,
        borderRadius: 4,
        width: "50%",
        paddingVertical: 14,
    },
    backButton: {
        borderWidth: 1,
        borderColor: "#aaa",
        marginRight: 6,
    },
    continueButton: {
        backgroundColor: "#8B0304",
        marginLeft: 6,
    },
    backText: {
        textAlign: "center",
        color: "#555",
        fontWeight: "500",
        fontSize: 16
    },
    continueText: {
        textAlign: "center",
        color: "#fff",
        fontWeight: "500",
        fontSize: 16
    },
    noOptionsText: {
        color: "#888",
        fontStyle: "italic",
        marginTop: 10,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    loaderText: {
        color: '#000',
        textAlignVertical: 'center',
        alignSelf: 'center',
        marginLeft: 10,
    },
    loaderView: {
        backgroundColor: '#fff',
        flexDirection: 'row',
        height: 67,
        width: 180,
        justifyContent: 'center',
        borderRadius: 5,
    },
});
