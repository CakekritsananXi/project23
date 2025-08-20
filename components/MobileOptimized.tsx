
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Mobile-optimized utilities
export const getMobileOptimizedStyles = () => ({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  touchableArea: {
    minHeight: 48, // Updated for better touch accessibility
    minWidth: 48,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
  },
  input: {
    height: screenWidth < 375 ? 42 : 44,
    paddingHorizontal: screenWidth < 375 ? 10 : 12,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: screenWidth < 375 ? 15 : 16,
    lineHeight: screenWidth < 375 ? 18 : 20,
  },
});

// Mobile-optimized button component
export const MobileButton: React.FC<{
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}> = ({ title, onPress, variant = 'primary', disabled = false }) => {
  const styles = getMobileOptimizedStyles();
  
  return (
    <TouchableOpacity
      style={[
        styles.touchableArea,
        {
          backgroundColor: variant === 'primary' ? '#007AFF' : '#F2F2F7',
          borderRadius: 8,
          paddingHorizontal: 20,
          opacity: disabled ? 0.6 : 1,
        }
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[
        styles.text,
        { color: variant === 'primary' ? 'white' : '#007AFF', fontWeight: '600' }
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

// Mobile-optimized input component
export const MobileInput: React.FC<{
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
}> = ({ placeholder, value, onChangeText, secureTextEntry = false, keyboardType = 'default' }) => {
  const styles = getMobileOptimizedStyles();
  
  return (
    <TextInput
      style={[styles.input, { borderColor: '#E5E5EA' }]}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      placeholderTextColor="#8E8E93"
    />
  );
};

// Mobile-optimized container
export const MobileContainer: React.FC<{
  children: React.ReactNode;
  scrollable?: boolean;
}> = ({ children, scrollable = false }) => {
  const styles = getMobileOptimizedStyles();
  
  if (scrollable) {
    return (
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    );
  }
  
  return <View style={styles.container}>{children}</View>;
};

// Screen dimension utilities
export const getScreenDimensions = () => ({
  width: screenWidth,
  height: screenHeight,
  isSmallScreen: screenWidth < 375,
  isLargeScreen: screenWidth > 414,
});

// Safe area padding for different devices
export const getSafeAreaPadding = () => ({
  paddingTop: 44, // Status bar height
  paddingBottom: 34, // Home indicator height on newer iPhones
});
