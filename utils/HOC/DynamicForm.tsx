import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Button,
  Alert,
} from 'react-native';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import DropDown from './Dropdown';
import { useSelector } from 'react-redux';
import { getformSchemaApi } from '../../APIFolder/EndpointHandler';

interface DynamicFormProps {
  components: any[];
  onSubmit: (body: any) => void;
}

const DynamicForm: React.FC<DynamicFormProps> = ({ components, onSubmit }) => {
  const nonButtonFields = components.filter(comp => comp.type !== 'button');
  const buttons = components.filter(comp => comp.type === 'button');
  const [loading, setLoading] = useState(false);
  const loginToken = useSelector((state: any) => state.login.loginToken);
  const [readOnlyFields, setReadOnlyFields] = useState<string[]>([]);


  const validationSchema = Yup.object(
    components
      .filter(f => f.key && !['html', 'button'].includes(f.type || ''))
      .reduce((acc, field) => {
        let validator: Yup.StringSchema | Yup.DateSchema | Yup.MixedSchema;

        switch (field.type) {
          case 'textfield':
          case 'select':
            validator = Yup.string().trim();
            if (field.validate?.required) {
              validator = validator.required(
                `${field.label || field.key} is required`,
              );
            }
            if (field.validate?.minLength) {
              validator = validator.min(
                Number(field.validate.minLength),
                `${field.label || field.key} must be at least ${field.validate.minLength
                } characters`,
              );
            }
            if (field.validate?.maxLength) {
              validator = validator.max(
                Number(field.validate.maxLength),
                `${field.label || field.key} must be at most ${field.validate.maxLength
                } characters`,
              );
            }
            if (field.validate?.pattern) {
              validator = validator.matches(
                new RegExp(field.validate.pattern),
                field.validate?.patternErrorMessage ||
                `${field.label || field.key} is invalid`,
              );
            }
            break;

          case 'datetime':
            validator = Yup.date();
            if (field.validate?.required) {
              validator = validator.required(
                `${field.label || field.key} is required`,
              );
            }
            break;

          default:
            validator = Yup.mixed();
            if (field.validate?.required) {
              validator = validator.required(
                `${field.label || field.key} is required`,
              );
            }
        }

        acc[field.key] = validator;
        return acc;
      }, {} as Record<string, Yup.AnySchema>),
  );

  const initialValues = components
    .filter(f => f.key && !['html', 'button'].includes(f.type || ''))
    .reduce((acc, param) => {
      acc[param.key] = '';
      return acc;
    }, {});

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      console.log("Form Values: ", values);
      onSubmit(values);
      resetForm();
    },
  });

  const fetchPincode = async (pin: string) => {
    try {
      setLoading(true);
      if (pin.length !== 6) return;
      if (!loginToken) {
        Alert.alert("Error", "No auth token available. Please login first.");
        return;
      }
      const requestBody = { pin: Number(pin) };
      const response = await getformSchemaApi(
        `https://pincodefetch.txninfra.com/api/v1/getCityStateDistrictAndroid`,
        requestBody,
        { Authorization: loginToken }
      );
      if (response.success) {
        const data = response.data.data;
        console.log("Pincode API Success:", data);


        formik.setFieldValue("city", data?.data?.city);
        formik.setFieldValue("state", data?.data?.state);
        formik.setFieldValue("district", data?.data?.district);

        // ✅ Optional: make those fields read-only
        setReadOnlyFields(["city", "state", "district"]);
      } else {
        console.log("Pincode API Failed:", response.error);
        Alert.alert("Error", response.error || "Failed to fetch pincode info.");
      }
    } catch (error: any) {
      console.error("Pincode API Exception:", error);
      Alert.alert("Error", error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };



  const renderField = (field: any) => {
    switch (field.type) {
      case 'html':
        return (
          <Text key={field.id} style={styles.htmlText}>
            {field.content.replace(/<[^>]+>/g, '')} {/* strip HTML tags */}
          </Text>
        );
      case 'textfield':
        return (
          <View key={field.id} style={styles.fieldContainer}>
            <Text style={styles.label}>
              {field.label}
              {field.validate?.required && <Text style={styles.required}> *</Text>}
            </Text>
            <TextInput
              style={[styles.input, formik.values?.[field.key]?.readOnly && { backgroundColor: '#eee', color: "#000" }]}
              placeholder={field.label}
              value={formik.values[field.key]}
              // editable={!readOnlyFields.includes(field.key.toLowerCase())}
              onChangeText={text => {
                formik.setFieldValue(field.key, text);

                // Trigger API when 6 digits entered
                if (field.key.toLowerCase().includes("pin") && text.length === 6) {
                  fetchPincode(text);
                }
              }}
              editable={
                !readOnlyFields.includes(field.key.toLowerCase())
              }
            />
            {formik.touched?.[field.key] && formik.errors?.[field.key] ? (
              <Text style={{ color: 'red' }}>{String(formik.errors[field.key])}</Text>
            ) : null}
          </View>
        );


      case 'select':
        return (
          <View key={field.id} style={styles.fieldContainer}>
            <Text style={styles.label}>
              {field.label}
              {field.validate?.required && (
                <Text style={styles.required}> *</Text>
              )}
            </Text>
            <DropDown
              placeholder={`Select ${field.label}`}
              value={formik.values?.[field.key]}
              items={field.values}
              onChange={value => formik.setFieldValue(field.key, value)}
            />
            {formik.touched?.[field.key] && formik.errors?.[field.key] ? (
              <Text style={{ color: 'red' }}>
                {String(formik.errors[field.key])}
              </Text>
            ) : (
              ''
            )}
          </View>
        );

      case 'datetime':
        return (
          <View key={field.id} style={styles.fieldContainer}>
            <Text style={styles.label}>
              {field.dateLabel}
              {field.validate?.required && (
                <Text style={styles.required}> *</Text>
              )}
            </Text>
            <DropDown
              placeholder={`Select ${field.dateLabel}`}
              value={formik.values?.[field.key]}
              items={Array.from(
                { length: new Date().getFullYear() - 1900 + 1 },
                (_, i) => {
                  const year = 1900 + i;
                  return { label: year.toString(), value: year.toString() };
                },
              )}
              onChange={value => formik.setFieldValue(field.key, value)}
            />
            {formik.touched?.[field.key] && formik.errors?.[field.key] ? (
              <Text style={{ color: 'red' }}>
                {String(formik.errors[field.key])}
              </Text>
            ) : (
              ''
            )}
          </View>
        );
      case 'button':
        return (
          <TouchableOpacity
            key={field.id}
            style={[
              styles.button,
              field.action === 'reset'
                ? styles.backButton
                : styles.continueButton,
            ]}
            onPress={() => {
              if (field.label === 'Back') {
                formik.resetForm();
                onSubmit(null);
              }
              if (field.label === 'Save & Continue') {
                formik.handleSubmit();
              }
            }}
          >
            <Text
              style={
                field.action === 'reset' ? styles.backText : styles.continueText
              }
            >
              {field.label}
            </Text>
          </TouchableOpacity>
        );

      default:
        return null;
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {nonButtonFields.map(field => renderField(field))}

      {buttons.length > 0 && (
        <View style={styles.buttonRow}>
          {buttons.map(btn => renderField(btn))}
        </View>
      )}
    </ScrollView>
  );
};

export default DynamicForm;

const styles = StyleSheet.create({
  container: {
    // padding: 10,
  },
  htmlText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#222',
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  fieldContainer: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
  },
  required: {
    color: 'red',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
  },
  //   button: {
  //     backgroundColor: '#8B0304',
  //     padding: 14,
  //     borderRadius: 8,
  //     alignItems: 'center',
  //     marginTop: 12,
  //   },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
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
});
