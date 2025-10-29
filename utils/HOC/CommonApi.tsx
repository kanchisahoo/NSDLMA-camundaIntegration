// import { StyleSheet, Text, View } from 'react-native'
// import React from 'react'
// import { useSelector } from 'react-redux';

// const CommonApi = () => {
//        const secretKey = 'a6T8tOCYiSzDTrcqPvCbJfy0wSQOVcfaevH0gtwCtoU=';
//     const passKey = 'bIRRDQhGwFGiRWYIb9EQllzJSm4MhbwA6Vf4E88WviP0VkmM'
// const loginToken = useSelector((state: any) => state.login.loginToken)
//   const getFormApiCall = async () => {
//           setLoading(true)
//           if (!loginToken) {
//               Alert.alert("Error", "No auth token available. Please login first.");
//               return;
//           }
  
//           const requestBody = {}
//           const encryptedBody = encryptRequest(JSON.stringify(requestBody), secretKey);
//           console.log(encryptedBody, "encrypted")
//           const response = await startProcessInstanceApi(
//               `https://api-stage.txninfra.com/encrStage/nsdlma/camunda/getFormSchema/${startProcessInstance[0]?.userTaskKey}`,
//               {
//                   RequestData: encryptedBody
//               },
//               {
//                   Authorization: loginToken
//               }
//           );
  
//           if (response.success) {
//               console.log("getformschema Success:", response.data);
//               // dispatch(set)
//               // Alert.alert("Success", "getformschema called successfully!");
//               const getFormSchemaResponse = response.data.ResponseData
//               const decreyptedGetformSchemaResponse: any = decryptResponse(
//                   getFormSchemaResponse,
//                   secretKey,
//               );
//               const getFormSchemaResult = JSON.parse(decreyptedGetformSchemaResponse);
//               console.log(getFormSchemaResult,"resulttt")
//               dispatch(setGetFormSchema(getFormSchemaResult))
//               setLoading(false)
//               // navigation.navigate("Dashboard" as never)
//               navigation.navigate("MerchantOnboarding" as never)
  
//           } else {
//               console.log("getformschema Failed:", response.error);
//               Alert.alert("Error", response.error);
//               setLoading(false)
//           }
//       }
//   return (
//     <View>
//       <Text>CommonApi</Text>
//     </View>
//   )
// }

// export default CommonApi

// const styles = StyleSheet.create({})