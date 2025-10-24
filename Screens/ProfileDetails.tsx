import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    ImageBackground,
    Modal,
    StyleSheet,
    Text,
    ToastAndroid,
    View,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSelector } from 'react-redux';
import CustomButton from '../utils/HOC/CustomButton';
import CustomModal from '../utils/Modals/CustomModal';
import UpdatePasswordModal from '../utils/Modals/UpdatePasswordModal';
import VerifyOtpModal from '../utils/Modals/VerifyOtpModal';
import { decryptResponse, encryptRequest } from '../utils/HOC/EncryptionDecreyption';
import axios from 'axios';

interface UpdatePasswordData {
    oldPassword: string;
    newPassword: string;
    mobileNumber: string;
}

const ProfileDetails = () => {
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const navigation = useNavigation();
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [showVerifyOtp, setShowVerifyOtp] = useState(false);
    const loginToken = useSelector((state: any) => state.login.loginToken)
    const [updatePasswordData, setUpdatePasswordData] = React.useState<UpdatePasswordData | null>(null);
    const appReducer = useSelector((state: any) => state.appReducer);
    const authReducer = useSelector((state: any) => state.authReducer);
    const profileDetails = appReducer?.dashboardResponse?.userInfo?.userProfile;
    const logoutSuccess = authReducer?.logoutResponse || {};
    const logoutError = authReducer?.logoutErrorResponse || {};
    const dashboardResult = useSelector((state: any) => state.screen.dashboardResponse)

    const onLogoutNSDL = () => {
        setLoading(true);
        // actions.clearReducerAuthN();
        // actions.logout({});
        setIsModalVisible(false);
        // clearLoginCredentialAuth()
        navigation.navigate("Signin" as never)

    };
    useEffect(() => {
        if (
            Object.keys(logoutSuccess)?.length > 0 ||
            Object.keys(logoutError)?.length > 0
        ) {
            setLoading(false);
        }
    }, [logoutSuccess, logoutError]);

    const handleVerifyOtp = async (values: any) => {
        setLoading(true)
        try {
            const url = 'https://api-services.txninfra.com/servicesStage/nsdlma/user-mgmt/user/update-password-using-old-password';
            const reqBody = encryptRequest(JSON.stringify({
                "oldPassword": updatePasswordData?.oldPassword,
                "newPassword": updatePasswordData?.newPassword,
                "otp": values.otp,
            }), 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU');

            const response = await axios.post(url, { RequestData: reqBody },
                { headers: { Authorization: loginToken } });

            const decryptedRes = decryptResponse(response.data.ResponseData, 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU');
            setLoading(false)
            console.log(decryptedRes);
            setUpdatePasswordData(null);
            const resJson = JSON.parse(decryptedRes || '{}');
            setShowVerifyOtp(false);
            if (resJson?.statusCode == 0) {
                ToastAndroid.show("Otp verified Successfully!", ToastAndroid.SHORT);
            } else {
                Alert.alert('Error', resJson?.statusDesc || 'OTP verification failed.', [
                    {
                        text: "OK",
                        onPress: () => {
                            setShowVerifyOtp(true);
                        },
                    },
                ]);
            }
        } catch (error) {
            setLoading(false)
            console.error("Error :", error);
        }
    }

    const handleResendOtp = async () => {
        setLoading(true)
        try {
            const url = 'https://api-services.txninfra.com/servicesStage/nsdlma/user-mgmt/user/send-change-password-otp';
            const reqBody = encryptRequest(JSON.stringify({
                "oldPassword": updatePasswordData?.oldPassword,
                "newPassword": updatePasswordData?.newPassword,
            }), 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU');
            // console.log(reqBody, "bodyyyy", loginToken)

            const response = await axios.post(url, { "RequestData": reqBody }, {
                headers: { Authorization: `${loginToken}`, 'Content-Type': 'application/json' }
            });
            setLoading(false)
            const decryptedRes = decryptResponse(response.data.ResponseData, 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU');

            console.log(decryptedRes);

            // setShowChangePassword(false);
            // setShowVerifyOtp(true);
        } catch (error) {
            setLoading(false)
            console.error("Error :", error);
        }

    }

    const handleUpdatePasswordOTP = async (oldPassword: any, newPassword: any) => {
        setLoading(true)
        try {
            const url = 'https://api-services.txninfra.com/servicesStage/nsdlma/user-mgmt/user/send-change-password-otp';
            const reqBody = encryptRequest(JSON.stringify({
                "oldPassword": oldPassword,
                "newPassword": newPassword
            }), 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU');
            // console.log(reqBody, "bodyyyy", loginToken)

            const response = await axios.post(url, { "RequestData": reqBody }, {
                headers: { Authorization: `${loginToken}`, 'Content-Type': 'application/json' }
            });

            const decryptedRes = decryptResponse(response.data.ResponseData, 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU');
            const JsonResponse = JSON.parse(decryptedRes || '{}');

            if (JsonResponse?.statusCode === 0) {
                setUpdatePasswordData((prev: any) => {
                    return {
                        ...prev, "oldPassword": oldPassword, "newPassword": newPassword, mobileNumber:
                            JsonResponse?.statusDesc
                    }
                });
                setShowChangePassword(false);
                setShowVerifyOtp(true);
            } else {
                Alert.alert('Error', JsonResponse?.statusDesc || 'OTP verification failed.', [
                    {
                        text: "OK",
                        onPress: () => {
                            setShowChangePassword(true);
                        },
                    },
                ]);
            }

        } catch (error) {
            setLoading(false);
            setShowChangePassword(false);
            Alert.alert('Error', 'Failed to send OTP.', [
                {
                    text: "OK",
                    onPress: () => {
                        setShowVerifyOtp(true);
                    },
                },
            ]);
        } finally {
            setLoading(false);
        }
    }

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

                <View style={{ flex: 1, backgroundColor: '#fff' }}>
                    <ImageBackground source={require("../assets/images/background.png")} resizeMode="cover" style={styles.image}>
                        <View
                            style={{
                                flex: 1,
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginTop: '7%',
                            }}>
                            <Image
                                style={{ height: 92, width: 92, borderRadius: 50 }}
                                source={require("../assets/images/profilePicture.jpg")}
                            />
                            <View
                                style={{
                                    backgroundColor: '#ffffff',
                                    height: 35,
                                    width: 35,
                                    borderRadius: 50,
                                    right: 130,
                                    top: 60,
                                    alignItems: "center",
                                    justifyContent: "center",
                                    position: 'absolute',
                                }}>
                                <MaterialCommunityIcons
                                    name={'pencil-outline'}
                                    size={26}
                                    color={'#000000'}
                                />
                            </View>
                        </View>
                        <View
                            style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                            <Text
                                style={{
                                    color: '#000',
                                    fontSize: 22,
                                    fontWeight: '500',
                                    marginBottom: 5,
                                }}>{dashboardResult?.userInfo?.userProfile?.firstName} {dashboardResult?.userInfo?.userProfile?.middleName} {dashboardResult?.userInfo?.userProfile?.lastName}</Text>
                            <Text
                                style={{
                                    color: '#546881',
                                    fontSize: 16,
                                    fontWeight: '400',
                                    marginBottom: 5,
                                }}>
                                ID :120737940000000104
                            </Text>
                            <Text
                                style={{
                                    color: '#546881',
                                    fontSize: 16,
                                    fontWeight: '400',
                                    marginBottom: 5,
                                }}>
                                Last Login : 1Dec, 2024 11: 15 AM
                            </Text>
                        </View>
                        <View style={{ flex: 5, paddingLeft: 30 }}>
                            <View style={{ marginBottom: 15 }}>
                                <Text style={{ color: '#546881', fontWeight: '400', fontSize: 16 }}>
                                    First Name
                                </Text>
                                <Text
                                    style={{
                                        color: '#000000',
                                        fontWeight: '400',
                                        fontSize: 16,
                                    }}>{`${dashboardResult?.userInfo?.userProfile?.firstName}`}</Text>
                            </View>
                            <View style={{ marginBottom: 15 }}>
                                <Text style={{ color: '#546881', fontWeight: '400', fontSize: 16 }}>
                                    Last Name
                                </Text>
                                <Text
                                    style={{
                                        color: '#000000',
                                        fontWeight: '400',
                                        fontSize: 16,
                                    }}>{`${dashboardResult?.userInfo?.userProfile?.lastName}`}</Text>
                            </View>
                            <View style={{ marginBottom: 15 }}>
                                <Text style={{ color: '#546881', fontWeight: '400', fontSize: 16 }}>
                                    Mobile Number
                                </Text>
                                <Text
                                    style={{
                                        color: '#000000',
                                        fontWeight: '400',
                                        fontSize: 16,
                                    }}>{dashboardResult?.userInfo?.userProfile?.mobileNumber}</Text>
                            </View>
                            <View style={{ marginBottom: 15 }}>
                                <Text style={{ color: '#546881', fontWeight: '400', fontSize: 16 }}>
                                    Email
                                </Text>
                                <Text
                                    style={{
                                        color: '#000',
                                        fontWeight: '400',
                                        fontSize: 16,
                                    }}>{dashboardResult?.userInfo?.userProfile?.email}</Text>
                            </View>
                            {/* <View style={{flex: 1,position: 'absolute', bottom: 0}}> */}
                            <CustomButton
                                round={false}
                                btnStyle={{
                                    width: '90%',
                                    height: 57,
                                    position: 'absolute',
                                    bottom: 85,
                                    borderWidth: 1,
                                    borderColor: '#8B0304',
                                    alignSelf: 'center',
                                }}
                                btnText="Change Password"
                                btnTextStyle={{ color: '#8B0304' }}
                                onPress={() =>
                                    setShowChangePassword(true)
                                }
                            />
                            <CustomButton
                                round={false}
                                btnStyle={{
                                    width: '90%',
                                    backgroundColor: '#8B0304',
                                    height: 57,
                                    position: 'absolute',
                                    bottom: 15,
                                    alignSelf: 'center',
                                    borderRadius: 4
                                }}
                                btnText="Logout"
                                btnTextStyle={{ color: '#fff' }}
                                onPress={() => setIsModalVisible(true)}
                            />
                            {/* </View> */}
                            <UpdatePasswordModal
                                visible={showChangePassword}
                                onClose={() => setShowChangePassword(false)}
                                onBackToLogin={() => navigation.goBack()}
                                onSetData={setUpdatePasswordData}
                                handleChangePasswordOtp={handleUpdatePasswordOTP}
                            />

                            <VerifyOtpModal
                                visible={showVerifyOtp}
                                onClose={() => setShowVerifyOtp(false)}
                                onVerify={handleVerifyOtp}
                                onResend={handleResendOtp}
                                maskedPhone={updatePasswordData?.mobileNumber}
                                onBackToLogin={() => { }} />
                        </View>
                    </ImageBackground>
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

export default ProfileDetails;

const styles = StyleSheet.create({
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    image: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: "white",
        width: "100%",
        // height:"80%"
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
