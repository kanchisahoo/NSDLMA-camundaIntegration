import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import { authApi, fetchFeatreApi, startProcessInstanceApi } from "../APIFolder/EndpointHandler";
import { setAuthToken, setFetchFeature, setGetFormSchema, setStartProcessInstance } from "../redux/LoginReducer";
import { decryptResponse, encryptRequest } from "../utils/HOC/EncryptionDecreyption";

const labels = [
    "Product Details",
    "Vehicle Details",
    "Loan Details",
    "Customer Profile",
    "Address",
];
const customStyles = {
    stepIndicatorSize: 30,
    currentStepIndicatorSize: 35,
    separatorStrokeWidth: 2,
    currentStepStrokeWidth: 3,
    stepStrokeCurrentColor: "#4CAF50", // current step border
    stepStrokeWidth: 2,
    stepStrokeFinishedColor: "#4CAF50", // completed step border
    stepStrokeUnFinishedColor: "#aaaaaa", // unfinished step border
    separatorFinishedColor: "#4CAF50", // completed line
    separatorUnFinishedColor: "#aaaaaa", // unfinished line
    stepIndicatorFinishedColor: "#4CAF50", // completed step fill
    stepIndicatorUnFinishedColor: "#ffffff", // unfinished step fill
    stepIndicatorCurrentColor: "#ffffff", // current step fill
    stepIndicatorLabelFontSize: 13,
    currentStepIndicatorLabelFontSize: 13,
    stepIndicatorLabelCurrentColor: "#4CAF50", // current step text
    stepIndicatorLabelFinishedColor: "#ffffff", // completed step text
    stepIndicatorLabelUnFinishedColor: "#aaaaaa", // unfinished step text
    labelColor: "#999999",
    labelSize: 13,
    currentStepLabelColor: "#4CAF50",
}

export default function Login() {
    const [formSchema, setFormSchema] = useState<any>(null);
    const [formData, setFormData] = useState<Record<string, any>>({});
    const [showDatePicker, setShowDatePicker] = useState<string | null>(null);
    const [currentPosition, setCurrentPosition] = useState(0);
    const [loading, setLoading] = useState(false);
    const [username, setUserName] = useState('iserveu');
    const [error, setError] = useState({ number: '', password: '' });
    const [password, setPassword] = useState('itpl4692');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const dispatch = useDispatch()
    const authToken = useSelector((state: any) => state.login.authToken);
    const fetchFeature = useSelector((state: any) => state.login.fetchFeature)
    const [bpmnId, setBpmnId] = useState("");
    const [accessToken, setAccessToken] = useState("")
    const [startProcessInstanceKey, setStartProcessInstanceKey] = useState("")
    const startProcessInstance = useSelector((state: any) => state.login.startProcessInstance)
    const navigation = useNavigation()
    const getFormSchema = useSelector((state: any) => state.login.getFormSchema)
    const [checkBoxInput, setCheckBoxInput] = useState(false);
    const secretKey = 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU=';

    const togglePasswordVisibility = () => {
        setIsPasswordVisible(!isPasswordVisible);
    }
    const authApiCall = async () => {
        setLoading(true)
        const response = await authApi(
            "https://authorization-server-common-admin-uat-twdwtabx5q-el.a.run.app/oauth/token",
            {
                grant_type: "password",
                username: "iserveu",
                password: "itpl4692",
            },
            
        );

        if (response.success) {
            const token = response.data.access_token;
            setAccessToken(token)
            console.log("authAPI Success:", response.data);
            dispatch(setAuthToken(token))
            // Alert.alert("Success", "authAPI called successfully!");
            setLoading(false)
            return token;
        } else {
            console.log("API Failed:", response.error);
            Alert.alert("Error", response.error);
            setLoading(false)
        }
    };
    const fetchFeatureApiCall = async () => {
        setLoading(true)
        if (!authToken) {
            Alert.alert("Error", "No auth token available. Please login first.");
            setLoading(false);
            return;
        }

        const requestBody = {
            feature_name: "LOS_start",
            bankcode: "sammriddh"
        }
        const encryptedBody = encryptRequest(JSON.stringify(requestBody), secretKey);
        console.log(encryptedBody, "encrypted")
        const response = await fetchFeatreApi(
            "https://apidev-sdk.iserveu.online/common/dynamicfeature/fetchFeature",
            {
                RequestData: encryptedBody
            },
            {
                Authorization: authToken
            }
        );

        if (response.success) {
            console.log("fetchAPI Success:", response.data);
            // Alert.alert("Success", "featureAPI called successfully!");
            const featureResponse = response.data.ResponseData
            const decreyptedFetchResponse: any = decryptResponse(
                featureResponse,
                secretKey,
            );
            const decreyptResult = JSON.parse(decreyptedFetchResponse);
            setBpmnId(decreyptResult.features[0]?.workflow_id)
            dispatch(setFetchFeature(decreyptResult.features))
            setLoading(false)
            console.log(decreyptResult.features, "123")
        } else {
            console.log("featureAPI Failed:", response.error);
            Alert.alert("Error", response.error);
            setLoading(false)
        }
    }
    const startProcessInstanceApiCall = async () => {
        setLoading(true)
        if (!authToken) {
            Alert.alert("Error", "No auth token available. Please login first.");
            return;
        }

        const requestBody = {
            applicationSource: "web",
            bpmnId: bpmnId
        }
        const encryptedBody = encryptRequest(JSON.stringify(requestBody), secretKey);
        console.log(encryptedBody, "encrypted")
        const response = await startProcessInstanceApi(
            "https://apidev-sdk.iserveu.online/common/camunda/startProcessInstance",
            {
                RequestData: encryptedBody
            },
            {
                Authorization: authToken
            }
        );

        if (response.success) {
            console.log("startProcessInstance Success:", response.data);
            // Alert.alert("Success", "startProcessInstance called successfully!");
            const startProcessInstanceResponse = response.data.ResponseData
            const decreyptedStartProcessInstanceResponse: any = decryptResponse(
                startProcessInstanceResponse,
                secretKey,
            );
            const startProcessInstanceResult = JSON.parse(decreyptedStartProcessInstanceResponse);
            setStartProcessInstanceKey(startProcessInstanceResult?.items.userTasks[0]?.userTaskKey)
            dispatch(setStartProcessInstance(startProcessInstanceResult.items.userTasks))
            console.log(startProcessInstanceResult.items.userTasks, "startprocessinstance")
            setLoading(false)
        } else {
            console.log("startProcessInstance Failed:", response.error);
            Alert.alert("Error", response.error);
            setLoading(false)
        }
    }
    const getFormApiCall = async () => {
        setLoading(true)
        if (!authToken) {
            Alert.alert("Error", "No auth token available. Please login first.");
            return;
        }

        const requestBody = {}
        const encryptedBody = encryptRequest(JSON.stringify(requestBody), secretKey);
        console.log(encryptedBody, "encrypted")
        const response = await startProcessInstanceApi(
            `https://apidev-sdk.iserveu.online/common/camunda/getFormSchema/${startProcessInstance[0]?.userTaskKey}`,
            {
                RequestData: encryptedBody
            },
            {
                Authorization: authToken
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
            dispatch(setGetFormSchema(getFormSchemaResult))
            setLoading(false)
            navigation.navigate("Dashboard" as never)
        } else {
            console.log("getformschema Failed:", response.error);
            Alert.alert("Error", response.error);
            setLoading(false)
        }
    }


    const handleRegister = async () => {
        try {
            setLoading(true);
            await authApiCall();                 // Step 1: Get token
            await fetchFeatureApiCall();         // Step 2: Get feature (needs token)
            await startProcessInstanceApiCall(); // Step 3: Start process (needs feature + token)
            await getFormApiCall();
        } catch (err: any) {
            Alert.alert("Error", err.message || "Something went wrong");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {loading ? (
                <Modal transparent={true} visible={loading} animationType="fade">
                    <View style={styles.loaderContainer}>
                        <View style={styles.loaderView}>
                            <ActivityIndicator size="large" color="#000" />
                            <Text style={styles.loaderText}>Loading...</Text>
                        </View>
                    </View>
                </Modal>
            ) : (
                <View style={styles.mainContainer}>
                    <ScrollView contentContainerStyle={styles.container}>
                        <Text style={styles.enterdetails}>Please enter your details.</Text>
                        <View>
                            <Text style={styles.userName}>
                                User Name<Text style={{ color: '#DE1135' }}>*</Text>
                            </Text>
                            <TextInput
                                style={styles.input}
                                onChangeText={setUserName}
                                value={username || ''}
                                placeholder="Enter User Name"
                                placeholderTextColor={'#909DAD'}
                                maxLength={20}
                                readOnly
                            />
                            {error.number ? (
                                <Text style={styles.errorText}>{error.number}</Text>
                            ) : null}
                        </View>
                        <View>
                            <Text style={styles.password}>
                                Password<Text style={{ color: '#DE1135' }}>*</Text>
                            </Text>
                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={styles.inputPassword}
                                    onChangeText={setPassword}
                                    value={password || ''}
                                    placeholder="Enter Password"
                                    secureTextEntry={!isPasswordVisible}
                                    placeholderTextColor={'#909DAD'}
                                    maxLength={20}
                                    readOnly
                                />
                                <TouchableOpacity
                                    onPress={togglePasswordVisibility}
                                    style={styles.iconContainer}>
                                    <Ionicons
                                        name={isPasswordVisible ? 'eye-outline' : 'eye-off-outline'}
                                        size={24}
                                        color="#546881"
                                    />
                                </TouchableOpacity>
                            </View>
                            {error.password ? (
                                <Text style={styles.errorText}>{error.password}</Text>
                            ) : null}
                        </View>


                    </ScrollView>
                    <TouchableOpacity
                        style={styles.registerBtn}
                        onPress={() => handleRegister()}
                    >
                        <Text style={styles.registerText}>Register</Text>
                    </TouchableOpacity>
                </View>


            )}
        </>
    );
}


const styles = StyleSheet.create({
    container: { padding: 16, backgroundColor: "#ffffff", flex: 1 },
    inputGroup: { marginBottom: 16 },
    label: { fontWeight: "bold", marginBottom: 6 },
    input: {
        alignItems: 'center',
        borderWidth: 0.2,
        borderRadius: 4,
        borderColor: '#000',
        height: 50,
        marginBottom: 14,
        marginTop: '4%',
        width: '94%',
        alignSelf: 'center',
    },
    dropdown: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        overflow: "hidden",
    },
    loaderView: {
        backgroundColor: '#fff',
        flexDirection: 'row',
        height: 67,
        width: 180,
        justifyContent: 'center',
        borderRadius: 5,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    loaderText: {
        color: '#E50000',
        textAlignVertical: 'center',
        alignSelf: 'center',
        marginLeft: 10,
    },
    enterdetails: {
        color: '#546881',
        fontSize: 16,
        fontWeight: '400',
        lineHeight: 40,
        textAlign: 'center',
        marginVertical: "5%"
    },
    password: {
        fontWeight: '500',
        fontSize: 16,
        lineHeight: 20,
        color: '#1D242D',
        alignItems: 'center',
        paddingHorizontal: '4%',
    },
    userName: {
        fontWeight: '500',
        fontSize: 16,
        lineHeight: 20,
        color: '#1D242D',
        alignItems: 'center',
        paddingHorizontal: '4%',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 0.2,
        borderRadius: 4,
        borderColor: '#000',
        height: 50,
        marginBottom: 14,
        marginTop: '4%',
        width: '94%',
        alignSelf: 'center',
        backgroundColor: '#ffffff',
    },
    inputPassword: {
        flex: 1,
        paddingHorizontal: 10,
        height: '100%',
        color: '#000',
    },
    iconContainer: {
        paddingHorizontal: 10,
    },
    errorText: {
        color: 'red',
        fontSize: 14,
        marginLeft: 12,
        marginBottom: '2%',
    },
    registerBtn: {
        backgroundColor: "blue",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 10,
        height: 50,
        margin: 16,
    },
    registerText: {
        color: "#fff",
        fontWeight: "600",
        fontSize: 16,
    },
    mainContainer: {
        flex: 1,
        backgroundColor: "#fff",
    },
});
