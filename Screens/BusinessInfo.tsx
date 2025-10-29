import {
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import StepIndicatorContainer from '../utils/HOC/StepIndicatorContainer';
import { useDispatch, useSelector } from 'react-redux';
import {
  setActiveUserTaskKey,
  setCompleteTask,
  setGetFormSchema,
  setTaskKey,
} from '../redux/LoginReducer';
import {
  decryptResponse,
  encryptRequest,
} from '../utils/HOC/EncryptionDecreyption';
import {
  completeTaskApi,
  getformSchemaApi,
} from '../APIFolder/EndpointHandler';
import DynamicForm from '../utils/HOC/DynamicForm';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

const BusinessInfo = () => {
    const [loading, setLoading] = useState(false);
    const completedTask = useSelector((state: any) => state.login.completedTask)
    const loginToken = useSelector((state: any) => state.login.loginToken)
    const activeUserTaskKey = useSelector((state: any) => state.login.activeUserTaskKey);
    const secretKey = 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU=';
    const completedTaskId = completedTask?.items?.userTasks[0]?.userTaskKey
    const getFormSchema = useSelector((state: any) => state.login.getFormSchema)
    console.log("completetaskui", getFormSchema?.form?.components[0]?.components)
    const components = getFormSchema?.form?.components?.[0]?.components || [];
    const [formData, setFormData] = useState({});
    const dispatch = useDispatch();
    const navigation = useNavigation()
    const previousTaskKey = useSelector((state: any) => state.login.previousTaskKey);

    const handleChange = (key: string, value: any) => {
        setFormData({ ...formData, [key]: value });
    };

    const getFormApiCall = async () => {
        setLoading(true)
        if (!loginToken) {
            Alert.alert("Error", "No auth token available. Please login first.");
            return;
        }
         const requestBody = {};
    const encryptedBody = encryptRequest(
      JSON.stringify(requestBody),
      secretKey,
    );
    console.log(encryptedBody, 'encrypted');
    const response = await getformSchemaApi(
      `https://api-stage.txninfra.com/encrStage/nsdlma/camunda/getFormSchema/${activeUserTaskKey}`,
      {
        RequestData: encryptedBody,
      },
      {
        Authorization: loginToken,
      },
    );

    if (response.success) {
      console.log('getformschema Success:', response.data);
      // dispatch(set)
      // Alert.alert("Success", "getformschema called successfully!");
      const getFormSchemaResponse = response.data.ResponseData;
      const decreyptedGetformSchemaResponse: any = decryptResponse(
        getFormSchemaResponse,
        secretKey,
      );
      const getFormSchemaResult = JSON.parse(decreyptedGetformSchemaResponse);
      console.log(getFormSchemaResult, 'resulttt');
      dispatch(setGetFormSchema(getFormSchemaResult));
      setLoading(false);
    } else {
      console.log('getformschema Failed:', response.error);
      Alert.alert('Error', response.error);
      setLoading(false);
    }
  };


    // const completeTaskApiCall = async () => {
    //     setLoading(true)
    //     if (!loginToken) {
    //         Alert.alert("Error", "No auth token available. Please login first.");
    //         return;
    //     }

    //     const requestBody = {}
    //     const encryptedBody = encryptRequest(JSON.stringify(requestBody), secretKey);
    //     console.log(encryptedBody, "encrypted")
    //     const response = await completeTaskApi(
    //         `https://api-stage.txninfra.com/encrStage/nsdlma/camunda/completeTask/${previousTaskKey}`,
    //         {
    //             RequestData: encryptedBody
    //         },
    //         {
    //             Authorization: loginToken
    //         }
    //     );

    //     if (response.success) {
    //         console.log("completeTask Success:", response.data);
    //         // dispatch(set)
    //         // Alert.alert("Success", "getformschema called successfully!");
    //         const completedTaskResponse = response.data.ResponseData
    //         const decreyptedCompleteTaskResponse: any = decryptResponse(
    //             completedTaskResponse,
    //             secretKey,
    //         );
    //         const completeTaskResult = JSON.parse(decreyptedCompleteTaskResponse);
    //         console.log(completeTaskResult, "resulttt")
    //         const completeTaskKey = completeTaskResult?.items?.userTasks[0]?.userTaskKey
    //         dispatch(setActiveUserTaskKey(completeTaskKey));
    //         dispatch(setCompleteTask(completeTaskResult))
    //         setLoading(false)
    //         // navigation.navigate("Dashboard" as never)
    //         navigation.navigate("BusinessInfo" as never)

    //     } else {
    //         console.log("completeTask Failed:", response.error);
    //         Alert.alert("Error", response.error);
    //         setLoading(false)
    //     }
    // }
    useEffect(() => {
        getFormApiCall()
    }, [])
    useFocusEffect(
        useCallback(() => {
            if (activeUserTaskKey) {
                // 🔥 Reset to the valid (previous) key whenever this screen comes back in focus
                //   dispatch(setActiveUserTaskKey(startInstance[0].userTaskKey));

                getFormApiCall()
            }
        }, [activeUserTaskKey])
    );

    const handleSubmit = (label: string) => {
        if (label === "Save & Continue") {
            console.log("Submit Data:", formData);
            // call completeTaskApiCall here
        } else if (label === "Back") {
            console.log("Go Back");
        }
    };
    const fetchPincode = async () => {
        setLoading(true)
        if (!loginToken) {
            Alert.alert("Error", "No auth token available. Please login first.");
            return;
        }

        const requestBody = {
            "pin": "751024"
        }

        const response = await getformSchemaApi(
            `https://pincodefetch.txninfra.com/api/v1/getCityStateDistrictAndroid`,
            {
                RequestData: requestBody
            },
            {
                Authorization: loginToken
            }
        );

        if (response.success) {
            console.log("pincode Success:", response.data.data);
            const getFormSchemaResponse = response.data.data
            console.log(getFormSchemaResponse, "resulttt")
            setLoading(false)

        } else {
            console.log("pincodeapi Failed:", response.error);
            Alert.alert("Error", response.error);
            setLoading(false)
        }
    }

  const completeTaskApiCall = async (requestBody: any) => {
    setLoading(true);
    if (!loginToken) {
      Alert.alert('Error', 'No auth token available. Please login first.');
      return;
    }

    const reqBody = requestBody
      ? { ...requestBody, go_next: true }
      : { go_next: false };

    const encryptedBody = encryptRequest(JSON.stringify(reqBody), secretKey);
    console.log(encryptedBody, 'encrypted');
    const response = await completeTaskApi(
      `https://api-stage.txninfra.com/encrStage/nsdlma/camunda/completeTask/${previousTaskKey}`,
      {
        RequestData: encryptedBody,
      },
      {
        Authorization: loginToken,
      },
    );

    if (response.success) {
      console.log('completeTask Success:', response.data);
      // dispatch(set)
      // Alert.alert("Success", "getformschema called successfully!");
      const completedTaskResponse = response.data.ResponseData;
      const decreyptedCompleteTaskResponse: any = decryptResponse(
        completedTaskResponse,
        secretKey,
      );
      const completeTaskResult = JSON.parse(decreyptedCompleteTaskResponse);
      console.log(completeTaskResult, 'resulttt');
      const completeTaskKey =
        completeTaskResult?.items?.userTasks[0]?.userTaskKey;

      dispatch(setTaskKey(completeTaskKey));
      dispatch(setActiveUserTaskKey(completeTaskKey));
      dispatch(setCompleteTask(completeTaskResult));
      setLoading(false);
      // navigation.navigate("Dashboard" as never)
      navigation.navigate('BusinessInfo' as never);
    } else {
      console.log('completeTask Failed:', response.error);
      Alert.alert('Error', response.error);
      setLoading(false);
    }
  };

  useEffect(() => {
    getFormApiCall();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (activeUserTaskKey) {
        // 🔥 Reset to the valid (previous) key whenever this screen comes back in focus
        //   dispatch(setActiveUserTaskKey(startInstance[0].userTaskKey));

        getFormApiCall();
      }
    }, [activeUserTaskKey]),
  );

//   const handleSubmit = (body: any) => {
//     completeTaskApiCall(body);
//   };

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
          <StepIndicatorContainer activeStep={1} />
          <DynamicForm components={components} onSubmit={handleSubmit} />
        </View>
      )}
    </>
  );
};

export default BusinessInfo;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 16,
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
