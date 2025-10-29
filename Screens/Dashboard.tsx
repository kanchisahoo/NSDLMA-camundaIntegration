import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    BackHandler,
    Image,
    ImageBackground,
    Modal,
    NativeModules,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    ToastAndroid,
    TouchableOpacity,
    useAnimatedValue,
    useWindowDimensions,
    View
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { setWalletResponse } from '../redux/ScreenReducer';
import { decryptResponse, encryptRequest } from '../utils/HOC/EncryptionDecreyption';
import CustomModal from '../utils/Modals/CustomModal';
import { getformSchemaApi, startProcessInstanceApi } from '../APIFolder/EndpointHandler';
import { setActiveUserTaskKey, setGetFormSchema, setPreviousTaskKey, setStartProcessInstance } from '../redux/LoginReducer';
const { MyNativeModule } = NativeModules;
const images = new Array(6).fill(
    'https://images.unsplash.com/photo-1556740749-887f6717d7e4',
);

const Dashboard = () => {
    const navigation = useNavigation();
    const [loading, setLoading] = useState(false);
    const [walletLoading, setWalletLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const dispatch = useDispatch()
    const [balance, setBalance] = useState("")
    const [viewVA, setViewVA] = useState<{ statusDesc: string }>({
        statusDesc: '',
    });
    const loginToken = useSelector((state: any) => state.login.loginToken)
    const dashboardResult = useSelector((state: any) => state.screen.dashboardResponse)
    const walletBalance = useSelector((state: any) => state.screen.wallet);
    const scrollX = useAnimatedValue(0);
    const [searchQuery, setSearchQuery] = useState('');
    const handleSearch = (query: any) => {
        setSearchQuery(query);
    };

    const appReducer = useSelector((state: any) => state.appReducer);

    const { width: windowWidth } = useWindowDimensions();
    const firstName =
        appReducer?.dashboardResponse?.userInfo?.userProfile?.firstName;
    const middleName =
        appReducer?.dashboardResponse?.userInfo?.userProfile?.middleName;
    const lastName =
        appReducer?.dashboardResponse?.userInfo?.userProfile?.lastName;
    const fullName = `${firstName ?? ''} ${middleName ?? ''} ${lastName ?? ''
        }`.trim();


    const secretKey = 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU=';
    const passKey = 'bIRRDQhGwFGiRWYIb9EQllzJSm4MhbwA6Vf4E88WviP0VkmM'
    const [startProcessInstanceKey, setStartProcessInstanceKey] = useState("")
    const startProcessInstance = useSelector((state: any) => state.login.startProcessInstance)
      const previousTaskKey = useSelector((state: any) => state.login.previousTaskKey)
    const onLogoutNSDL = () => {
        // setLoading(true)/;
        setIsModalVisible(false);

        navigation.navigate("Signin" as never);
    };
    const handleLogout = async () => {
        setLoading(true);
        setIsModalVisible(false);
        console.log(loginToken, "tokennn")
        try {
            const response = await axios.post(
                'https://api-services.txninfra.com/servicesStage/nsdlma/user-auth/logout',
                {},
                {
                    headers: {
                        Authorization: loginToken,
                    },
                },
            );

            console.log(response.data, "logoutttt");
            const decryptedRes = decryptResponse(
                response.data.ResponseData,
                'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU',
            );

            if (decryptedRes) {
                console.log('Decrypted Response:', JSON.parse(decryptedRes));
                navigation.navigate('Dashboard' as never);
            } else {
                console.error('Decryption failed, response is null');
            }
        } catch (error: any) {
            console.error('Error: ', error);
            Alert.alert(
                'Login Failed',
                error?.response?.data?.error_description ||
                'An error occurred during login. Please try again.',
            );
        }
    };


    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                Alert.alert('Exit App', 'Are you sure you want to exit?', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Exit', onPress: () => BackHandler.exitApp() },
                ]);
                return true; // prevent default behavior
            };

            const subscription = BackHandler.addEventListener(
                'hardwareBackPress',
                onBackPress,
            );

            return () => subscription.remove(); // ✅ correct cleanup
        }, []),
    );


    useEffect(() => {
        const walletApi = async () => {
            setWalletLoading(true);
            try {
                const response = await axios.get(
                    'https://api-stage.txninfra.com/encrStage/nsdlma/wallet2-balance/fetch-balance',
                    {
                        headers: {
                            Authorization: loginToken,
                            pass_key: passKey,
                        },
                    }
                );
                const decryptedRes = decryptResponse(response.data.ResponseData, secretKey);
                if (decryptedRes) {
                    const decreptedWalletResponse = JSON.parse(decryptedRes);
                    setBalance(decreptedWalletResponse?.response?.balance);

                    dispatch(setWalletResponse(decreptedWalletResponse.response))
                    ToastAndroid.show("Wallet Api fetched Successfully!", ToastAndroid.SHORT);
                } else {
                    console.error('Decryption failed, response is null');
                }
            } catch (error: any) {
                console.log(error, "walleterror");

                Alert.alert(
                    "walletApi Failed",
                    error?.response?.data?.error_description ||
                    "An error occurred during fetching Data. Please try again."
                );
            } finally {
                setWalletLoading(false);
            }
        };

        walletApi(); // ✅ run on mount (or when loginToken changes)
    }, [loginToken]);

    const startProcessInstanceApiCall = async () => {
        setLoading(true)
        if (!loginToken) {
            Alert.alert("Error", "No auth token available. Please login first.");
            return;
        }

        const requestBody = {
            applicationSource: "web3.0",
            bpmnId: "nsdlma_onboarding",
            processVariables: {}
        }
        const encryptedBody = encryptRequest(JSON.stringify(requestBody), secretKey);
        console.log(encryptedBody, "encrypted")
        const response = await startProcessInstanceApi(
            "https://api-stage.txninfra.com/encrStage/nsdlma/camunda/startProcessInstance",
            {
                RequestData: encryptedBody
            },
            {
                Authorization: loginToken,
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
            dispatch(setPreviousTaskKey(startProcessInstanceResult?.items.userTasks[0]?.userTaskKey))
            dispatch(setStartProcessInstance(startProcessInstanceResult.items.userTasks))
            console.log(startProcessInstanceResult.items.userTasks, "startprocessinstance")
            setLoading(false)
        } else {
            console.log("startProcessInstance Failed:", response.error);
            Alert.alert("Error", response.error);
            setLoading(false)
        }
    }

    useEffect(() => {
        startProcessInstanceApiCall()
    }, [])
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
            console.log(getFormSchemaResult,"resulttt")
            dispatch(setActiveUserTaskKey(getFormSchemaResult[0]?.userTaskKey))
            dispatch(setGetFormSchema(getFormSchemaResult))
            setLoading(false)
            // navigation.navigate("Dashboard" as never)
            navigation.navigate("MerchantOnboarding" as never)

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
                <View style={{ flex: 1, backgroundColor: '#ffffff', height: '100%' }}>
                    {/* <ImageBackground
            source={require("../assets/images/background-image.png")}
            resizeMode="cover"
            style={styles.image}> */}
                    <ScrollView style={{ flexGrow: 1 }}>
                        <Image
                            source={require("../assets/images/bank.png")}
                            style={{
                                height: 43,
                                width: '85%',
                                alignSelf: 'center',
                                marginTop: 20,
                            }}
                        />
                        <View
                            style={{
                                height: 80,
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                width: '92%',
                                alignSelf: 'center',
                            }}>

                            <TouchableOpacity style={{ width: '48%', flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
                                onPress={() =>
                                    navigation.navigate(
                                        "ProfileDetails" as never,
                                    )
                                }>
                                <View>
                                    <MaterialIcons
                                        name="account-circle"
                                        size={35}
                                        color={'#111111'}
                                    // onPress={() => setIsModalVisible(true)}
                                    />
                                </View>
                                <View>
                                    <Text
                                        style={{
                                            fontWeight: '400',
                                            fontSize: 16,
                                            color: "#111111"
                                        }}>
                                        Welcome
                                    </Text>
                                    <Text style={{ fontSize: 20, fontWeight: '600', color: "#111111" }}>
                                        {dashboardResult?.userInfo?.userProfile?.firstName} {dashboardResult?.userInfo?.userProfile?.middleName} {dashboardResult?.userInfo?.userProfile?.lastName}
                                    </Text>
                                </View>

                            </TouchableOpacity>
                            <View
                                style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    gap: 6,
                                }}>
                                <Ionicons
                                    name="notifications"
                                    size={24}
                                    style={{ letterSpacing: 30, right: 7 }}
                                    color={'#111111'}
                                />

                                <Ionicons
                                    name="exit-outline"
                                    size={28}
                                    color={'#111111'}
                                    onPress={() => setIsModalVisible(true)}
                                />
                            </View>
                        </View>

                        {/* <View style={{ width: "92%", alignItems: "center", flexDirection: "row", alignSelf: "center" }}> */}
                        <View
                            style={{
                                backgroundColor: '#8B0304',
                                width: '92%',
                                borderRadius: 10,
                                flexDirection: 'row',
                                padding: 15,
                                justifyContent: 'space-between',
                                alignSelf: 'center',
                            }}>
                            <View>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Text
                                        style={{
                                            left: '2%',
                                            fontSize: 16,
                                            fontWeight: '400',
                                            marginLeft: '2%',
                                            color: '#fff',
                                        }}>
                                        Wallet
                                    </Text>
                                </View>
                                {walletLoading ? (
                                    <ActivityIndicator size="small" color="#000" />
                                ) : (
                                    <Text
                                        style={{
                                            fontSize: 18,
                                            fontWeight: '500',
                                            left: '3%',
                                            top: '3%',
                                            color: '#fff',
                                        }}>
                                        ₹ {walletBalance?.balance}
                                    </Text>
                                )}
                            </View>
                            <Image
                                source={require("../assets/images/walletBGImage.png")}
                                style={{ width: 107, height: 66, marginVertical: -10 }}
                            />
                            <TouchableOpacity
                                style={{
                                    backgroundColor: '#fff',
                                    width: '30%',
                                    borderRadius: 12,
                                    height: 40,
                                    // padding: 10,
                                    alignSelf: "center",
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}
                                onPress={() => {
                                    // navigation.navigate(
                                    //   navigationString.HOME.WALLET_TOP_UP as never,
                                    // );
                                }}>
                                <Text
                                    style={{ fontSize: 16, fontWeight: '400', color: '#8B0304' }}>
                                    Add Money
                                </Text>
                            </TouchableOpacity>
                        </View>
                        {/* </View> */}

                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-evenly',
                                alignItems: 'center',
                                alignSelf: 'center',
                                marginTop: 15,
                            }}>
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search"
                                onChangeText={handleSearch}
                                value={searchQuery}
                                placeholderTextColor={'#909DAD'}
                                textAlign="left"
                            />
                            <MaterialIcons
                                name="search"
                                size={25}
                                color="#909DAD"
                                style={{ position: 'absolute', left: '80%' }}
                            />
                        </View>

                        <View
                            style={{
                                borderColor: '#fff',
                                borderWidth: 1,
                                borderRadius: 10,
                                marginTop: 10,
                                width: 380,
                                alignSelf: 'center',
                                padding: 10,
                                backgroundColor: 'rgba(255,255,255,0.4 )',
                            }}>
                            {/* Title */}
                            <Text
                                style={{ fontSize: 16, fontWeight: '500', marginBottom: 15 }}>
                                Quick Actions
                            </Text>
                            {/* Grid layout */}
                            <TouchableOpacity style={{ flexDirection: 'row', flexWrap: 'wrap', width: '100%', }} >
                                {
                                    [
                                        {
                                            title: 'Self Onboarding',
                                            icon: require("../assets/images/user-list.png"),
                                        },
                                        // {
                                        //     title: 'User List',
                                        //     icon: require("../assets/images/user-list.png"),
                                        // },
                                        // {
                                        //     title: 'Transaction Reports',
                                        //     icon: require("../assets/images/stack.png"),
                                        // },
                                    ].map((item, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={{
                                                width: '43%',
                                                backgroundColor: '#fff',
                                                borderRadius: 10,
                                                borderColor: '#eee',
                                                borderWidth: 1,
                                                padding: 15,
                                                marginBottom: 15,
                                                marginRight: index % 2 === 0 ? '5%' : 0,
                                                alignItems: 'center',
                                            }}
                                            onPress={() => getFormApiCall()}
                                        >
                                            <Image
                                                source={item.icon}
                                                style={{ width: 48, height: 48, marginBottom: 10 }}
                                                resizeMode="contain"
                                            />
                                            <Text style={{ fontSize: 16, color: '#000' }}>{item.title}</Text>
                                        </TouchableOpacity>
                                    ))
                                }

                            </TouchableOpacity>
                        </View>


                        <View style={{ alignItems: "center", justifyContent: "flex-end", marginTop: '20%' }}>
                            <View style={styles.scrollContainer}>
                                {/* Scrollable images */}
                                <ScrollView
                                    horizontal
                                    pagingEnabled
                                    showsHorizontalScrollIndicator={false}
                                    onScroll={Animated.event(
                                        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                                        { useNativeDriver: false }
                                    )}
                                    scrollEventThrottle={16}>
                                    {images.map((image, index) => (
                                        <View
                                            style={{ width: windowWidth, height: 200 }}
                                            key={index}>
                                            <ImageBackground
                                                source={require("../assets/images/Advertisement.png")}
                                                style={styles.card}
                                                imageStyle={{ resizeMode: 'cover' }}
                                            />
                                        </View>
                                    ))}
                                </ScrollView>

                                {/* Indicator Dots */}
                                <View style={styles.indicatorContainer}>
                                    {images.map((_, index) => {
                                        const width = scrollX.interpolate({
                                            inputRange: [
                                                windowWidth * (index - 1),
                                                windowWidth * index,
                                                windowWidth * (index + 1),
                                            ],
                                            outputRange: [8, 16, 8],
                                            extrapolate: 'clamp',
                                        });

                                        const backgroundColor = scrollX.interpolate({
                                            inputRange: [
                                                windowWidth * (index - 1),
                                                windowWidth * index,
                                                windowWidth * (index + 1),
                                            ],
                                            outputRange: ['transparent', '#264189', 'transparent'],
                                            extrapolate: 'clamp',
                                        });

                                        const borderColor = scrollX.interpolate({
                                            inputRange: [
                                                windowWidth * (index - 1),
                                                windowWidth * index,
                                                windowWidth * (index + 1),
                                            ],
                                            outputRange: ['#264189', '#264189', '#264189'],
                                            extrapolate: 'clamp',
                                        });

                                        return (
                                            <Animated.View
                                                key={index}
                                                style={[
                                                    styles.normalDot,
                                                    {
                                                        width,
                                                        backgroundColor,
                                                        borderColor,
                                                        borderWidth: 1,
                                                    },
                                                ]}
                                            />
                                        );
                                    })}
                                </View>
                            </View>
                        </View>
                    </ScrollView>
                </View>
            )}
            {isModalVisible && (
                <CustomModal
                    visible={isModalVisible}
                    onClose={() => {
                        setIsModalVisible(false);
                    }}
                    onLogout={() => onLogoutNSDL()}
                />
            )}
        </>
    );
};

export default Dashboard;

const styles = StyleSheet.create({
    image: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'white',
        width: '100%',
        // height:"123%"
    },

    title: {
        color: '#000',
        fontSize: 18,
        fontWeight: '500',
    },
    mingcutenotificationFill: {
        borderRadius: 9,
        backgroundColor: '#fefeff',
        borderColor: '#eef0f1',
        borderWidth: 0.8,
        width: 40,
        height: 40,
        justifyContent: 'center',
        overflow: 'hidden',
        borderStyle: 'solid',
        alignItems: 'center',
        flexDirection: 'row',
    },
    subtitle: {
        fontSize: 11,
        color: '#546881',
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
    scrollContainer: {
        height: 220,
        alignItems: 'center',
        justifyContent: 'center',
        // marginTop:"10%"
    },
    card: {
        flex: 1,
        marginVertical: 4,
        marginHorizontal: 16,
        borderRadius: 10,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
    },

    normalDot: {
        height: 8,
        width: 8,
        borderRadius: 4,
        marginHorizontal: 4,
    },

    indicatorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 0,
    },
    searchInput: {
        height: 55,
        width: '92%',
        borderColor: '#ccc',
        borderWidth: 0.5,
        borderRadius: 30,
        paddingHorizontal: 15,
        backgroundColor: '#fff',
    },
});
