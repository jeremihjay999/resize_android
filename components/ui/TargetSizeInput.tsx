import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useAppContext } from '../../context/AppContext';

interface TargetSizeInputProps {
  value: number;
  onChange: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  label?: string;
}

export function TargetSizeInput({
  value,
  onChange,
  minValue = 10,
  maxValue = 10000,
  label = 'Target Size (KB)',
}: TargetSizeInputProps) {
  const { theme } = useAppContext();
  const [inputValue, setInputValue] = useState(value.toString());
  const [isFocused, setIsFocused] = useState(false);

  const handleChangeText = (text: string) => {
    // Allow only numbers
    const numericValue = text.replace(/[^0-9]/g, '');
    setInputValue(numericValue);
  };

  const handleBlur = () => {
    setIsFocused(false);
    
    // Parse the input value
    let numValue = parseInt(inputValue, 10);
    
    // Apply constraints
    if (isNaN(numValue)) {
      numValue = value;
    } else if (numValue < minValue) {
      numValue = minValue;
    } else if (numValue > maxValue) {
      numValue = maxValue;
    }
    
    // Update the input and parent component
    setInputValue(numValue.toString());
    onChange(numValue);
  };

  const adjustValue = (amount: number) => {
    const currentValue = parseInt(inputValue, 10) || 0;
    const newValue = Math.max(minValue, Math.min(currentValue + amount, maxValue));
    setInputValue(newValue.toString());
    onChange(newValue);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <View style={styles.inputContainer}>
        <TouchableOpacity 
          style={[styles.button, { backgroundColor: theme.primary }]} 
          onPress={() => adjustValue(-100)}
          disabled={parseInt(inputValue, 10) <= minValue}
        >
          <Text style={styles.buttonText}>-100</Text>
        </TouchableOpacity>
        
        <TextInput
          style={[
            styles.input,
            { 
              borderColor: isFocused ? theme.primary : theme.border,
              color: theme.text,
              backgroundColor: theme.card
            }
          ]}
          value={inputValue}
          onChangeText={handleChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          keyboardType="numeric"
          maxLength={5}
        />
        
        <TouchableOpacity 
          style={[styles.button, { backgroundColor: theme.primary }]} 
          onPress={() => adjustValue(100)}
          disabled={parseInt(inputValue, 10) >= maxValue}
        >
          <Text style={styles.buttonText}>+100</Text>
        </TouchableOpacity>
      </View>
      <Text style={[styles.hint, { color: theme.text }]}>
        {parseInt(inputValue, 10) < 100 
          ? 'Very small size, may result in low quality' 
          : parseInt(inputValue, 10) < 500 
            ? 'Good balance of size and quality' 
            : 'Larger size, better quality'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 4,
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  hint: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
}); 