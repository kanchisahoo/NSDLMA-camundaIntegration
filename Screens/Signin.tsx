import { ActivityIndicator, Alert, Image, ImageBackground, Modal, ScrollView, StyleSheet, Text, TextInput, ToastAndroid, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';

import { Formik } from 'formik';
import * as Yup from 'yup';
import { CodeField, Cursor, useBlurOnFulfill, useClearByFocusCell } from 'react-native-confirmation-code-field';
import { useNavigation } from '@react-navigation/native';
import { loginApi } from '../APIFolder/EndpointHandler';
import { setLoginToken } from '../redux/LoginReducer';
import { useDispatch, useSelector } from 'react-redux';
import { decryptResponse, encryptRequest } from '../utils/HOC/EncryptionDecreyption';
import axios from 'axios';
import { setDashboardResponse } from '../redux/ScreenReducer';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface VerifyOtpModalProps {
    visible: boolean;
    onClose: () => void;
    onVerify?: (otp: string) => void;
    onResend?: () => void;
    maskedPhone?: string; // e.g. "+91-XXX XXX 8282"
}

interface ForgotPasswordModalProps {
    visible: boolean;
    onClose: () => void;
    onSendOtp?: (values: { username: string }) => void;
}
interface InputProps {
    visible: boolean;
    onClose: () => void;
    onResetPassword?: (values: {
        currentPassword: string;
        newPassword: string;
        confirmPassword: string;
    }) => void;
}
type ForgotPasswordStage =
    | 'forgot-password'
    | 'verify-otp'
    | 'update-password'
    | 'password-changed'
    | 'none';

const CELL_COUNT = 6;


const Signin = () => {
    const [signInModal, setSignInModal] = useState(true); // keep always open
    const [remember, setRemember] = useState(false);
    const toggleCheckboxRemember = () => setRemember(prev => !prev);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [accessToken, setAccessToken] = useState("")
    const navigation = useNavigation();
    const [forgotModalVisible, setForgotModalVisible] = useState(false);
    const [otpModalVisible, setOtpModalVisible] = useState(false);
    const dashboardResult = useSelector((state: any) => state.screen.dashboardResponse)
    const loginToken = useSelector((state: any) => state.login.loginToken)
    const formikRef = useRef<any>(null);
    const [timer, setTimer] = useState(30);
    const dispatch = useDispatch()
    const secretKey = 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU';
    const [passwordChangedVisible, setPasswordChangedVisible] = useState(false);
    // ✅ Validation Schema
    const SigninSchema = Yup.object().shape({
        username: Yup.string()
            .required("Please enter your username")
            // .matches(/^[A-Za-z0-9]+$/, "Username should contain only letters and numbers")
            .min(5, "Username must be at least 5 characters")
            .max(50, "Username must be at most 50 characters")
            .test(
                "no-spaces",
                "Username should not contain spaces at the beginning or end",
                (val) => (val ? val.trim() === val : true)
            ),
        password: Yup.string()
            .required("Please enter your password")
            .min(8, "Password must be at least 8 characters")
            .max(50, "Password must be at most 50 characters")
            .test(
                "no-spaces",
                "Password should not contain spaces at the beginning or end",
                (val) => (val ? val.trim() === val : true)
            )
        // .matches(
        //     /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,20}$/,
        //     "Password must contain at least one special character, one uppercase letter, and one number"
        // ),
    });

    const forgotSchema = Yup.object().shape({
        username: Yup.string()
            .required("Please enter your username")
            // .matches(/^[A-Za-z0-9]+$/, "Username should scontain only letters and numbers")
            .min(5, "Username must be at least 5 characters")
            .max(50, "Username must be at most 50 characters")
            .test(
                "no-spaces",
                "Username should not contain spaces at the beginning or end",
                (val) => (val ? val.trim() === val : true)
            ),
    });
    const otpSchema = Yup.object().shape({
        otp: Yup.string().required('OTP is required').length(CELL_COUNT),
    });

    const handleResend = (resetForm: () => void) => {
        resetForm();
        setTimer(30);
        console.log('Resend OTP pressed');
    };
    useEffect(() => {
        if (!otpModalVisible) return;
        if (timer > 0) {
            const interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [timer, otpModalVisible]);
    // const handlePasswordChanged = () => {
    //     // Show the modal after password change
    //     setPasswordChangedVisible(true);
    //     setOtpModalVisible(false)
    // };

    const handleBackToLogin = () => {
        setPasswordChangedVisible(false);
        setSignInModal(true)
        // navigation.navigate('Login' as never); // Adjust route name
    };

    const handleLogin = async (username: any, password: any) => {
        try {
            setLoading(true);
            const reqBody = encryptRequest(
                JSON.stringify({
                    grant_type: 'password',
                    username,
                    password,
                }),
                secretKey,
            );

            const response = await axios.post(
                'https://api-services.txninfra.com/servicesStage/nsdlma/user-auth/user/login',
                { RequestData: reqBody },
                {
                    headers: {
                        Authorization:
                            'Basic bnNkbC1tYS1vYXV0aDItY2xpZW50Om5zZGwtbWEtb2F1dGgtcGFzc3dvcmQ=',
                        'Content-Type': 'application/json',
                    },
                }
            );

            const decryptedRes = decryptResponse(
                response.data.ResponseData,
                secretKey,
            );
            console.log(decryptedRes, "111")
            if (decryptedRes) {
                setLoading(false);
                ToastAndroid.show("User Login Successfully!", ToastAndroid.SHORT);
                const decreptedToken = JSON.parse(decryptedRes);
                if (remember) {
                    await AsyncStorage.setItem(
                        "userCredentials",
                        JSON.stringify({ username, password })
                    );
                } else {
                    await AsyncStorage.removeItem("userCredentials");
                }
                console.log(decreptedToken?.access_token, "dddd")
                dispatch(setLoginToken(decreptedToken?.access_token));

                // ✅ pass token directly
                handleDashboard(decreptedToken?.access_token);
            } else {
                console.error('Decryption failed, response is null');
            }
        } catch (error: any) {
            setLoading(false);
            setSignInModal(false);
            console.log(error);

            Alert.alert(
                "Login Failed",
                error?.response?.data?.error_description ||
                "An error occurred during login. Please try again.",
                [
                    {
                        text: "OK",
                        onPress: () => {
                            setSignInModal(true);
                        },
                    },
                ]
            );
        }
    };

    const handleDashboard = async (token: string) => {
        try {
            setLoading(true);

            const response = await axios.get(
                'https://api-services.txninfra.com/servicesStage/nsdlma/user-mgmt/user/dashboard',
                {
                    headers: {
                        Authorization: token,
                    },
                }
            );

            const decryptedRes = decryptResponse(
                response.data.ResponseData,
                secretKey,
            );

            if (decryptedRes) {
                setLoading(false);
                const decreptedDashboardResponse = JSON.parse(decryptedRes);
                dispatch(setDashboardResponse(decreptedDashboardResponse));
                ToastAndroid.show("User Login Successfully!", ToastAndroid.SHORT);
                navigation.navigate('Dashboard' as never);
            } else {
                console.error('Decryption failed, response is null');
            }
        } catch (error: any) {
            setLoading(false);
            setSignInModal(false);
            console.log(error, "dashboarderror");

            Alert.alert(
                "Login Failed",
                error?.response?.data?.error_description ||
                "An error occurred during login. Please try again.",
                [
                    {
                        text: "OK",
                        onPress: () => {
                            setSignInModal(true);
                        },
                    },
                ]
            );
        }
    };

    const handleSendOtp = async (username: string) => {
        setLoading(true)

        try {
            const url =
                'https://api-services.txninfra.com/servicesStage/nsdlma/user-mgmt/utility/send-forgot-password-otp';
            const reqBody = encryptRequest(
                JSON.stringify({
                    userName: username,
                }),
                'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU',
            );

            const response = await axios.post(url, { RequestData: reqBody });

            const decryptedResStr: any = decryptResponse(
                response.data.ResponseData,
                'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU',
            );
            let decryptedRes;
            try {
                decryptedRes = JSON.parse(decryptedResStr);
            } catch {
                decryptedRes = decryptedResStr;
            }

            console.log("Final decrypted response:", decryptedRes);

            if (Number(decryptedRes?.statusCode) === -1) {
                setForgotModalVisible(false);
                Alert.alert("Login Failed", decryptedRes?.statusDesc || "Unknown error",
                    [
                        {
                            text: "OK",
                            onPress: () => {
                                setForgotModalVisible(true);
                            },
                        },
                    ]
                );
            } else if (Number(decryptedRes?.statusCode) === 0) {
                ToastAndroid.show("Otp sent successfully!", ToastAndroid.SHORT);
                setForgotModalVisible(false);
                setOtpModalVisible(true);
            }
        } catch (error) {
            console.error('Error', error);
            Alert.alert('Error', 'Failed to send OTP. Please try again.',
                [
                    {
                        text: "OK",
                        onPress: () => {
                            setForgotModalVisible(true);
                        },
                    },
                ]
            );
        } finally {
            setLoading(false);
        }
    };
    const onVerify = async (value: string) => {
        try {
            const url =
                'https://api-services.txninfra.com/servicesStage/nsdlma/user-mgmt/utility/verify-otp-send-temporary-password';
            const reqBody = encryptRequest(
                JSON.stringify({
                    userName: dashboardResult?.userInfo?.userName,
                    otp: value,
                }),
                'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU',
            );

            const response = await axios.post(url, { RequestData: reqBody });

            const decryptedRes = decryptResponse(
                response.data.ResponseData,
                'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU',
            );

            console.log('decryptedRes', decryptedRes);

            const resJson = JSON.parse(decryptedRes || '{}');
            if (resJson?.statusCode == 0) {
                ToastAndroid.show("Otp verified Successfully!", ToastAndroid.SHORT);
                setPasswordChangedVisible(true)
            } else {
                Alert.alert('Error', resJson?.statusDesc || 'OTP verification failed.', [
                    {
                        text: "OK",
                        onPress: () => {
                            setOtpModalVisible(true);
                        },
                    },
                ]);
            }
        } catch (error) {
            console.error('Error', error);
            Alert.alert('Error', 'OTP verification failed. Please try again.',
                [
                    {
                        text: "OK",
                        onPress: () => {
                            setOtpModalVisible(true);
                        },
                    },
                ]
            );
        }
    };
    useEffect(() => {
        const loadCredentials = async () => {
            const saved = await AsyncStorage.getItem("userCredentials");
            if (saved && formikRef.current) {
                const { username, password } = JSON.parse(saved);
                formikRef.current.setFieldValue("username", username);
                formikRef.current.setFieldValue("password", password);
                setRemember(true);
            }
        };
        loadCredentials();
    }, []);


    return (

        <ScrollView contentContainerStyle={styles.container}>
            <ImageBackground
                source={require("../assets/images/background-image.png")}
                resizeMode="cover"
                style={styles.image}
            />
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
                <>
                    <Modal visible={signInModal} transparent animationType="none" style={{ zIndex: 1 }}>
                        <TouchableWithoutFeedback>
                            <View style={styles.overlay}>
                                <TouchableWithoutFeedback>
                                    <View style={styles.modalContainer}>
                                        <Text style={styles.title}>Welcome</Text>
                                        <Text style={styles.subtitle}>Please enter your details.</Text>

                                        {/* ✅ Formik form */}
                                        <Formik
                                            innerRef={formikRef}
                                            initialValues={{ username: '', password: '', }}
                                            validationSchema={SigninSchema}
                                            onSubmit={(values) => {
                                                console.log("Form submitted:", values);
                                                handleLogin(values.username, values.password);
                                            }}

                                        >
                                            {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                                                <>
                                                    {/* Username */}
                                                    <Text style={styles.label}>Username</Text>
                                                    <TextInput
                                                        style={[
                                                            styles.input,
                                                            touched.username && errors.username ? styles.inputError : null
                                                        ]}
                                                        placeholder="Enter Username"
                                                        value={values.username}
                                                        onChangeText={handleChange('username')}
                                                        onBlur={handleBlur('username')}
                                                        maxLength={50}
                                                    />
                                                    {touched.username && errors.username && (
                                                        <Text style={styles.errorText}>{errors.username}</Text>
                                                    )}

                                                    {/* Password */}
                                                    <Text style={styles.label}>Password</Text>
                                                    <View
                                                        style={[
                                                            styles.inputWrapper,
                                                            touched.password && errors.password ? styles.inputError : null,
                                                        ]}
                                                    >
                                                        <TextInput
                                                            style={styles.inputField}
                                                            placeholder="Enter Password"
                                                            secureTextEntry={!showPassword}
                                                            value={values.password}
                                                            onChangeText={handleChange('password')}
                                                            onBlur={handleBlur('password')}
                                                            maxLength={50}
                                                        />
                                                        <TouchableOpacity
                                                            style={styles.iconWrapper}
                                                            onPress={() => setShowPassword(!showPassword)}
                                                        >
                                                            <MaterialCommunityIcons
                                                                name={showPassword ? "eye" : "eye-off"}
                                                                size={22}
                                                                color="#666"
                                                            />
                                                        </TouchableOpacity>
                                                    </View>

                                                    {touched.password && errors.password && (
                                                        <Text style={styles.errorText}>{errors.password}</Text>
                                                    )}


                                                    {/* Remember + Forgot Password */}
                                                    <View style={styles.row}>
                                                        <View style={styles.checkBoxView}>
                                                            <TouchableOpacity onPress={toggleCheckboxRemember}>
                                                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                                    {!remember ? (
                                                                        <MaterialCommunityIcons
                                                                            name="checkbox-blank-outline"
                                                                            size={20}
                                                                            color="#000"
                                                                        />
                                                                    ) : (
                                                                        <MaterialCommunityIcons
                                                                            name="check"
                                                                            size={20}
                                                                            color="#fff"
                                                                            style={{ backgroundColor: '#8B0304' }}
                                                                        />
                                                                    )}
                                                                    <Text style={styles.remember}>Remember me</Text>
                                                                </View>
                                                            </TouchableOpacity>

                                                            <TouchableOpacity onPress={() => { setForgotModalVisible(true), setSignInModal(false) }}>
                                                                <Text style={styles.forgot}>Forgot Password</Text>
                                                            </TouchableOpacity>
                                                        </View>
                                                    </View>

                                                    {/* Submit button */}

                                                    <TouchableOpacity
                                                        style={styles.otpButton}
                                                        onPress={() => {
                                                            handleSubmit(); // ensures Formik validation runs
                                                        }}
                                                    >
                                                        <View style={styles.otpButtonContent}>
                                                            <Text style={styles.otpButtonText}>Sign In</Text>
                                                            <AntDesign name="arrowright" color={'#fff'} size={25} />
                                                        </View>
                                                    </TouchableOpacity>
                                                </>
                                            )}
                                        </Formik>
                                    </View>
                                </TouchableWithoutFeedback>
                            </View>
                        </TouchableWithoutFeedback>
                    </Modal>
                    <Modal visible={forgotModalVisible} transparent animationType="fade">
                        <View style={styles.overlay}>
                            {/* <TouchableWithoutFeedback onPress={() => setForgotModalVisible(false)}>
                                <View style={styles.overlayBackground} />
                            </TouchableWithoutFeedback> */}

                            <View style={styles.modalContainer}>
                                <TouchableOpacity onPress={() => { setForgotModalVisible(false); setSignInModal(true); }}>
                                    <Text style={styles.backText}>
                                        <AntDesign name="arrowleft" size={20} color="#8B0000" /> Back to login
                                    </Text>
                                </TouchableOpacity>


                                {/* Title */}
                                <Text style={styles.title}>Forgot your Password?</Text>
                                <Text style={styles.subtitle}>
                                    Enter your username to receive an OTP.
                                </Text>

                                {/* Forgot Password Form */}
                                <Formik
                                    initialValues={{ username: '' }}
                                    validationSchema={forgotSchema}
                                    onSubmit={(values) => {
                                        console.log('Forgot Password Values:', values);
                                        handleSendOtp(values.username);

                                    }}>
                                    {({
                                        handleChange,
                                        handleBlur,
                                        handleSubmit,
                                        values,
                                        errors,
                                        touched,
                                    }) => (
                                        <>
                                            <Text style={styles.label}>Username</Text>
                                            <TextInput
                                                style={[
                                                    styles.input,
                                                    touched.username && errors.username
                                                        ? styles.inputError
                                                        : null,
                                                ]}
                                                placeholder="Enter Username"
                                                placeholderTextColor="#999"
                                                onChangeText={handleChange('username')}
                                                onBlur={handleBlur('username')}
                                                value={values.username}
                                            />
                                            {touched.username && errors.username && (
                                                <Text style={styles.errorText}>{errors.username}</Text>
                                            )}

                                            <TouchableOpacity
                                                style={styles.otpButton}
                                                onPress={() => { handleSubmit() }}>
                                                <View style={styles.otpButtonContent}>
                                                    <Text style={styles.otpButtonText}>Send OTP</Text>
                                                    <AntDesign name="arrowright" color={'#fff'} size={25} />
                                                </View>
                                            </TouchableOpacity>
                                        </>
                                    )}
                                </Formik>
                            </View>
                        </View>
                    </Modal>
                    <Modal visible={otpModalVisible} transparent animationType="fade">
                        <View style={styles.overlay}>
                            <View style={styles.modalContainer}>
                                <TouchableOpacity
                                    onPress={() => {
                                        setOtpModalVisible(false);
                                        setSignInModal(true);
                                    }}
                                >
                                    <Text style={styles.backText}>
                                        <AntDesign name="arrowleft" size={20} color={'#8B0000'} /> Back to login
                                    </Text>
                                </TouchableOpacity>

                                <Text style={styles.title}>Verify OTP</Text>
                                <Text style={styles.subtitle}>
                                    The OTP password was sent to +91-XXX XXX 8282
                                </Text>

                                <Formik
                                    initialValues={{ otp: '' }}
                                    validationSchema={otpSchema}
                                    onSubmit={(values) => {
                                        console.log('OTP Verified:', values.otp);
                                        onVerify(values?.otp)
                                        setOtpModalVisible(false);
                                        // Next step: open reset-password modal
                                    }}
                                >
                                    {({ handleSubmit, values, setFieldValue, errors, touched, resetForm }) => {
                                        const ref = useBlurOnFulfill({
                                            value: values.otp,
                                            cellCount: CELL_COUNT,
                                        });
                                        const [props, getCellOnLayoutHandler] = useClearByFocusCell({
                                            value: values.otp,
                                            setValue: (v) => setFieldValue('otp', v),
                                        });

                                        return (
                                            <>
                                                <Text style={styles.label}>Enter Your OTP</Text>
                                                <CodeField
                                                    ref={ref}
                                                    {...props}
                                                    value={values.otp}
                                                    onChangeText={(val) => setFieldValue('otp', val)}
                                                    cellCount={CELL_COUNT}
                                                    rootStyle={styles.codeFieldRoot}
                                                    keyboardType="number-pad"
                                                    textContentType="oneTimeCode"
                                                    renderCell={({ index, symbol, isFocused }) => (
                                                        <View
                                                            key={index}
                                                            style={[
                                                                styles.cellRoot,
                                                                isFocused && styles.focusCell,
                                                                touched.otp && errors.otp ? styles.cellError : null,
                                                            ]}
                                                            onLayout={getCellOnLayoutHandler(index)}
                                                        >
                                                            <Text style={styles.cellText}>
                                                                {symbol || (isFocused ? <Cursor /> : null)}
                                                            </Text>
                                                        </View>
                                                    )}
                                                />

                                                {touched.otp && errors.otp && (
                                                    <Text style={styles.errorText}>{errors.otp}</Text>
                                                )}

                                                <Text style={styles.expiryText}>OTP will expire in 30 seconds</Text>

                                                <TouchableOpacity style={styles.verifyButton} onPress={() => { handleSubmit() }}>
                                                    <View style={styles.verifyButtonContent}>
                                                        <Text style={styles.verifyButtonText}>Verify OTP</Text>
                                                        <AntDesign name="arrowright" color={'#fff'} size={25} />
                                                    </View>
                                                </TouchableOpacity>

                                                {timer > 0 ? (
                                                    <Text style={styles.resendText}>
                                                        Resend Code after 00:{timer < 10 ? `0${timer}` : timer}
                                                    </Text>
                                                ) : (
                                                    <TouchableOpacity
                                                        style={styles.resendButton}
                                                        onPress={() => handleResend(resetForm)}
                                                    >
                                                        <Text style={styles.resendButtonText}>Generate New OTP</Text>
                                                    </TouchableOpacity>
                                                )}
                                            </>
                                        );
                                    }}
                                </Formik>
                            </View>
                        </View>
                    </Modal>
                    <Modal visible={passwordChangedVisible} transparent animationType="none">
                        <TouchableWithoutFeedback onPress={() => setPasswordChangedVisible(false)}>
                            <View style={styles.overlay}>
                                <TouchableWithoutFeedback onPress={() => { }}>
                                    <View style={styles.modalContainer}>
                                        <Text style={styles.title}>Password Changed</Text>
                                        <Text style={styles.subtitle}>
                                            This is to confirm that the password for your account has been
                                            successfully changed.
                                        </Text>

                                        <View style={styles.imageContainer}>
                                            <Image
                                                source={require('../assets/images/success.png')}
                                                style={{ width: 200, height: 100 }}
                                            />
                                        </View>

                                        <TouchableOpacity
                                            style={styles.ActionButton}
                                            onPress={handleBackToLogin}
                                        >
                                            <View style={styles.ActionContent}>
                                                <Text style={styles.ActionText}>Login</Text>
                                                <AntDesign name="arrowright" color={'#fff'} size={15} />
                                            </View>
                                        </TouchableOpacity>
                                    </View>
                                </TouchableWithoutFeedback>
                            </View>
                        </TouchableWithoutFeedback>
                    </Modal>
                </>
            )}
        </ScrollView>
    );
};


// Your same styles...


export default Signin

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: "#ffefef"
    },
    image: {
        flex: 1,
        justifyContent: "center",
        width: "100%",
        height: "50%",
        resizeMode: "contain"
    },
    overlay: {
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: "rgba(0,0,0,0.0)",
    },
    overlayBackground: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
    modalContainer: {
        backgroundColor: "#fff",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        // elevation: 10,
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
    title: {
        fontSize: 22,
        fontWeight: "600",
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: "#666",
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        marginBottom: 6,
        fontWeight: "500",
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 10,
        height: 45,
        marginBottom: 12,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    checkBoxView: {
        flexDirection: 'row',
        width: '94%',
        alignItems: 'center',
        margin: '3%',
        justifyContent: 'space-between',
    },
    rowLeft: {
        flexDirection: "row",
        alignItems: "center",
    },
    remember: {
        marginLeft: 6,
    },
    forgot: {
        color: "#8B0304",
        fontWeight: "500",
    },
    signInButton: {
        backgroundColor: "#8B0000",
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: "center",


    },
    signInText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    inputError: {
        borderColor: 'red',
        // borderWidth:1
    },

    otpButton: {
        backgroundColor: '#8B0000',
        borderRadius: 8,
        paddingVertical: 14,
        marginTop: 10,
    },
    otpButtonContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    otpButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    errorText: {
        fontSize: 12,
        color: 'red',
        marginBottom: 8,
    },
    ActionButton: {
        backgroundColor: '#8B0000',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 10,
    },
    ActionContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    ActionText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    backText: {
        color: '#8B0000',
        fontWeight: '500',
        marginBottom: 20,
    },
    codeFieldRoot: {
        marginBottom: 16,
        justifyContent: 'space-between',
    },
    cellRoot: {
        width: 45,
        height: 50,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cellText: {
        fontSize: 18,
        textAlign: 'center',
    },
    focusCell: {
        borderColor: '#8B0000',
    },
    cellError: {
        borderColor: 'red',
    },

    expiryText: {
        fontSize: 13,
        color: '#666',
        marginBottom: 20,
    },
    verifyButton: {
        backgroundColor: '#8B0000',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
        marginBottom: 16,
    },
    verifyButtonContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    verifyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    resendText: {
        textAlign: 'center',
        color: '#8B0000',
        fontWeight: '500',
    },
    resendButton: {
        borderWidth: 1,
        borderColor: '#8B0000',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
    },
    resendButtonText: {
        color: '#8B0000',
        fontSize: 16,
        fontWeight: '600',
    },

    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        marginBottom: 12,
        paddingHorizontal: 10,
    },
    inputField: {
        flex: 1,
        paddingVertical: 10,
        height: 42,
        borderColor: "#ccc"

    },
    iconWrapper: {
        paddingHorizontal: 4,
    },

    imageContainer: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 30,
        paddingTop: 20,
    }



})


