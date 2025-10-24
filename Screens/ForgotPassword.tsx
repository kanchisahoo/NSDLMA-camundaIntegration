import React, { useState } from 'react';
import {
  ImageBackground,
  StyleSheet,
  View,
  Alert,
} from 'react-native';


import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import LoginModal from '../utils/Modals/LoginModal';
import ForgotPasswordModal from '../utils/Modals/ForgotPasswordModal';
import VerifyOtpModal from '../utils/Modals/VerifyOtpModal';
import { decryptResponse, encryptRequest } from '../utils/HOC/EncryptionDecreyption';
import PasswordChanged from '../utils/Modals/PasswordChanged';

type ForgotPasswordStage =
  | 'login'
  | 'forgot-password'
  | 'verify-otp'
  | 'update-password'
  | 'password-changed'
  | 'none';

const ForgotPassword = () => {
  const [stage, setStage] = useState<ForgotPasswordStage>('login');
  const [authData, setAuthData] = useState<any>(null);

  const navigator = useNavigation();

  const handleSendOtp = async (username: string) => {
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

      const decryptedRes = decryptResponse(
        response.data.ResponseData,
        'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU',
      );

      console.log('decryptedRes', decryptedRes);
      setStage('verify-otp');
      setAuthData((prev: any) => {
        return { ...prev, username };
      });
    } catch (error) {
      console.error('Error', error);
      Alert.alert('Error', 'Failed to send OTP. Please try again.');
    }
  };

  const onVerify = async (value: string) => {
    try {
      const url =
        'https://api-services.txninfra.com/servicesStage/nsdlma/user-mgmt/utility/verify-otp-send-temporary-password';
      const reqBody = encryptRequest(
        JSON.stringify({
          userName: authData?.username,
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
      setAuthData(null);
      setStage('password-changed');
    } catch (error) {
      console.error('Error', error);
      Alert.alert('Error', 'OTP verification failed. Please try again.');
    }
  };

  const handleLogin = async (username: any, password: any) => {
    try {
      const reqBody = encryptRequest(
        JSON.stringify({
          grant_type: 'password',
          username: username,
          password: password,
        }),
        'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU',
      );

      console.log(reqBody,"bodyyyy")
      const response = await axios.post(
        'https://api-services.txninfra.com/servicesStage/nsdlma/user-auth/user/login',
        { RequestData: reqBody },
        {
          headers: {
            Authorization:
              'Basic bnNkbC1tYS1vYXV0aDItY2xpZW50Om5zZGwtbWEtb2F1dGgtcGFzc3dvcmQ=',
          },
        },
      );

      // console.log(response.data);
      const decryptedRes = decryptResponse(
        response.data.ResponseData,
        'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU',
      );

      if (decryptedRes) {
        console.log('Decrypted Response:', JSON.parse(decryptedRes));
        navigator.navigate('Dashboard' as never);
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

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../assets/images/background-image.png')}
        style={{ flex: 0.5, paddingBottom: 100 }}
        resizeMode="contain"
      />

      <LoginModal
        visible={stage === 'login'}
        onClose={() => console.log('Modal closed')}
        onForgotPassword={() => setStage('forgot-password')}
        handleLogin={handleLogin}
      />

      <ForgotPasswordModal
        visible={stage === 'forgot-password'}
        onClose={() => console.log('Modal closed')}
        onSendOtp={handleSendOtp}
        onBackToLogin={() => setStage('login')}
      />

      {stage === 'verify-otp' && (
        <VerifyOtpModal
          visible={stage === 'verify-otp'}
          onClose={() => console.log('Modal closed')}
          onVerify={onVerify}
          maskedPhone="+91-XXX XXX 8282"
          onBackToLogin={() => setStage('login')}
        />
      )}

      <PasswordChanged
        visible={stage === 'password-changed'}
        onClose={() => console.log('Modal closed')}
        onBackToLogin={() => setStage('login')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEFEF',
  },
});

export default ForgotPassword;