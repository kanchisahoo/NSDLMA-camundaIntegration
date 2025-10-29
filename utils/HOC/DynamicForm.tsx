import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';

interface DynamicFormProps {
    components: any[];
    onChange: (key: string, value: any) => void;
    onSubmit: (label: string) => void;
}

const DynamicForm: React.FC<DynamicFormProps> = ({ components, onChange, onSubmit }) => {
    const nonButtonFields = components.filter(
    (comp) => comp.type !== 'button'
  );
  const buttons = components.filter((comp) => comp.type === 'button');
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
                            style={styles.input}
                            placeholder={field.label}
                            onChangeText={(text) => onChange(field.key, text)}
                        />
                    </View>
                );

            case 'select':
                return (
                    <View key={field.id} style={styles.fieldContainer}>
                        <Text style={styles.label}>
                            {field.label}
                            {field.validate?.required && <Text style={styles.required}> *</Text>}
                        </Text>
                        <TouchableOpacity
                            style={styles.dropdown}
                            onPress={() => console.log(`Select option for ${field.key}`)}
                        >
                            <Text>Select {field.label}</Text>
                        </TouchableOpacity>
                    </View>
                );

           case 'button':
    return (
        <View key={field.id} style={styles.buttonRow}>
            {field?.buttons?.map((btn: any) => (
                <TouchableOpacity
                    key={btn.id}
                    style={[
                        styles.button,
                        btn.action === "reset"
                            ? styles.backButton
                            : styles.continueButton,
                    ]}
                    onPress={() => onSubmit(btn.label)}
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
    );


            default:
                return null;
        }
    };

    return (
         <ScrollView contentContainerStyle={styles.container}>
      {nonButtonFields.map((field) => renderField(field))}

      {/* ✅ Render all buttons only once in one row */}
      {buttons.length > 0 && (
        <View style={styles.buttonRow}>
          {buttons.map((btn: any) => (
            <TouchableOpacity
              key={btn.id}
              style={[
                styles.button,
                btn.label.toLowerCase().includes('back')
                  ? styles.backButton
                  : styles.continueButton,
              ]}
              onPress={() => onSubmit(btn.label)}>
              <Text
                style={
                  btn.label.toLowerCase().includes('back')
                    ? styles.backText
                    : styles.continueText
                }>
                {btn.label}
              </Text>
            </TouchableOpacity>
          ))}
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
        flexDirection: "row",
        justifyContent: "space-between",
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
});

