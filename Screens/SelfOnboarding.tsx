import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import StepIndicatorContainer from '../utils/HOC/StepIndicatorContainer';
import {
  decryptResponse,
  encryptRequest,
} from '../utils/HOC/EncryptionDecreyption';
import {
  completeTaskApi,
  getformSchemaApi,
  startProcessInstanceApi,
} from '../APIFolder/EndpointHandler';
import { useDispatch, useSelector } from 'react-redux';
import { setCompleteTask } from '../redux/LoginReducer';
import DynamicForm from '../utils/HOC/DynamicForm';
import { useNavigation } from '@react-navigation/native';

const SelfOnboarding = () => {
  const secretKey = 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU=';
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [taskKey, setTaskKey] = useState<any>('');
  const [processInstance, setProcessInstance] = useState<any>(null);
  const [formSchema, setFormSchema] = useState<any>(null);
  const [formComponents, setFormComponents] = useState<any>([]);
  const [formList, setFormList] = useState<any>([]);
  const loginToken = useSelector((state: any) => state.login.loginToken);
  const startProcessInstance = useSelector(
    (state: any) => state.login.startProcessInstance,
  );

  const handleStartProcessInstance = async () => {
    try {
      setLoading(true);

      if (!loginToken) {
        Alert.alert('Error', 'No auth token available. Please login first.');
        return;
      }

      const requestBody = {
        applicationSource: 'web3.0',
        bpmnId: 'nsdlma_onboarding',
        processVariables: {},
      };

      const encryptedBody = encryptRequest(
        JSON.stringify(requestBody),
        secretKey,
      );

      const response = await startProcessInstanceApi(
        'https://api-stage.txninfra.com/encrStage/nsdlma/camunda/startProcessInstance',
        { RequestData: encryptedBody },
        { Authorization: loginToken },
      );

      if (response.success) {
        const decryptedStartProcessInstanceResponse: any = decryptResponse(
          response.data.ResponseData,
          secretKey,
        );

        const startProcessInstanceResult = JSON.parse(
          decryptedStartProcessInstanceResponse,
        );

        setTaskKey(
          startProcessInstanceResult?.items?.userTasks?.[0]?.userTaskKey,
        );
        setProcessInstance(startProcessInstanceResult?.items?.userTasks);

        // console.log('Start process instance:', startProcessInstanceResult);
        console.log(
          'Task Key from startProcessInstance :',
          startProcessInstanceResult?.items?.userTasks?.[0]?.userTaskKey,
        );
      } else {
        console.log('startProcessInstance Failed:', response.error);
        Alert.alert(
          'Error',
          response.error || 'Failed to start process instance.',
        );
      }
    } catch (error: any) {
      console.error('startProcessInstance Exception:', error);
      Alert.alert(
        'Error',
        error?.message || 'Something went wrong. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteTask = async (reqBody: any) => {
    try {
      setLoading(true);

      if (!loginToken) {
        Alert.alert('Error', 'No auth token available. Please login first.');
        return;
      }

      if (activeStep === 0 && !reqBody) {
        navigation.goBack();
      }

      const requestBody = reqBody
        ? {
            processVariables: {
              [formSchema.form.components[0].path]: reqBody,
            },
            go_next: true,
          }
        : { processVariables: { go_next: false } };

      console.log('ReqBody : ', requestBody);

      const encryptedBody = encryptRequest(
        JSON.stringify(requestBody),
        secretKey,
      );

      console.log('Task Key Before completeTask :', taskKey);
      const response = await completeTaskApi(
        `https://api-stage.txninfra.com/encrStage/nsdlma/camunda/completeTask/${taskKey}`,
        { RequestData: encryptedBody },
        { Authorization: loginToken },
      );

      if (response.success) {
        const decryptedCompleteTaskResponse: any = decryptResponse(
          response.data.ResponseData,
          secretKey,
        );

        const completeTaskResult = JSON.parse(decryptedCompleteTaskResponse);

        console.log('Complete Task Result:', completeTaskResult);
        console.log(
          'Task Key after completeTask : ',
          completeTaskResult?.items?.userTasks?.[0]?.userTaskKey,
        );

        setFormSchema(null);
        setFormComponents([]);
        setTaskKey(completeTaskResult?.items?.userTasks?.[0]?.userTaskKey);

        if (reqBody) {
          if (activeStep == formList.length - 1) {
            navigation.goBack();
          } else {
            setActiveStep(prevStep => prevStep + 1);
          }
        } else {
          setActiveStep(prevStep => (prevStep > 0 ? prevStep - 1 : 0));
        }
        //Remove or make a local state update if not needed globally
        dispatch(setCompleteTask(completeTaskResult));
      } else {
        console.log('Complete Task Failed:', response.error);
        Alert.alert('Error', response.error || 'Request failed.');
      }
    } catch (error: any) {
      console.error('Complete Task Exception:', error);
      Alert.alert(
        'Error',
        error?.message || 'Something went wrong. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGetForm = async () => {
    try {
      setLoading(true);

      if (!loginToken) {
        Alert.alert('Error', 'No auth token available. Please login first.');
        return;
      }

      const encryptedBody = encryptRequest(JSON.stringify({}), secretKey);

      const response = await getformSchemaApi(
        `https://api-stage.txninfra.com/encrStage/nsdlma/camunda/getFormSchema/${taskKey}`,
        { RequestData: encryptedBody },
        { Authorization: loginToken },
      );

      if (response.success) {
        const decryptedGetFormSchemaResponse: any = decryptResponse(
          response.data.ResponseData,
          secretKey,
        );

        const getFormSchemaResult = JSON.parse(decryptedGetFormSchemaResponse);

        console.log('Get Form Schema : ', getFormSchemaResult);

        setFormComponents(
          getFormSchemaResult?.form?.components?.[0]?.components || [],
        );
        setFormSchema(getFormSchemaResult);
        setFormList(getFormSchemaResult?.processVariables?.formslist || []);
      } else {
        console.log('getFormSchema Failed:', response.error);
        Alert.alert('Error', response.error || 'Failed to fetch form schema.');
      }
    } catch (error: any) {
      console.error('getFormSchema Exception:', error);
      Alert.alert(
        'Error',
        error?.message || 'Something went wrong. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleStartProcessInstance();
  }, []);

  useEffect(() => {
    if (taskKey) {
      handleGetForm();
    }
  }, [taskKey]);
    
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
          <StepIndicatorContainer
            activeStep={activeStep}
            stepsList={formList}
          />
          <DynamicForm
            components={formComponents}
            onSubmit={handleCompleteTask}
          />
        </View>
      )}
    </>
  );
};

export default SelfOnboarding;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  headerText: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
  },
  stepContainer: {
    // alignItems: "center",
    marginBottom: 20,
  },
  stepText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeStep: {
    color: '#b30000',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 10,
    color: '#1D242D',
  },
  radioContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  radioLabel: {
    fontSize: 14,
    color: '#546881',
    marginLeft: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  button: {
    flex: 1,
    borderRadius: 4,
    width: '50%',
    paddingVertical: 14,
  },
  backButton: {
    borderWidth: 1,
    borderColor: '#aaa',
    marginRight: 6,
  },
  continueButton: {
    backgroundColor: '#8B0304',
    marginLeft: 6,
  },
  backText: {
    textAlign: 'center',
    color: '#555',
    fontWeight: '500',
    fontSize: 16,
  },
  continueText: {
    textAlign: 'center',
    color: '#fff',
    fontWeight: '500',
    fontSize: 16,
  },
  noOptionsText: {
    color: '#888',
    fontStyle: 'italic',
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
