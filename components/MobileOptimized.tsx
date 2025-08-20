
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Responsive dimensions
export const responsiveWidth = (percentage: number) => {
  return (percentage / 100) * screenWidth;
};

export const responsiveHeight = (percentage: number) => {
  return (percentage / 100) * screenHeight;
};

export const responsiveFontSize = (size: number) => {
  const scale = screenWidth / 320;
  const newSize = size * scale;
  return Math.max(12, Math.min(newSize, 30));
};

// Mobile-optimized Button component
interface MobileButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  fullWidth?: boolean;
}

export const MobileButton: React.FC<MobileButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  fullWidth = false,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        styles[`button${variant.charAt(0).toUpperCase() + variant.slice(1)}`],
        fullWidth && styles.buttonFullWidth,
        disabled && styles.buttonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[styles.buttonText, styles[`buttonText${variant.charAt(0).toUpperCase() + variant.slice(1)}`]]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

// Mobile-optimized Input component
interface MobileInputProps {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
}

export const MobileInput: React.FC<MobileInputProps> = ({
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
}) => {
  return (
    <TextInput
      style={[styles.input, multiline && styles.inputMultiline]}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      multiline={multiline}
      numberOfLines={numberOfLines}
      placeholderTextColor="#9CA3AF"
    />
  );
};

// Mobile-optimized Card component
interface MobileCardProps {
  children: React.ReactNode;
  padding?: number;
}

export const MobileCard: React.FC<MobileCardProps> = ({ children, padding = 16 }) => {
  return (
    <View style={[styles.card, { padding }]}>
      {children}
    </View>
  );
};

// Mobile-optimized Container component
interface MobileContainerProps {
  children: React.ReactNode;
  padding?: number;
}

export const MobileContainer: React.FC<MobileContainerProps> = ({ children, padding = 20 }) => {
  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={{ padding }}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  // Button styles
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonPrimary: {
    backgroundColor: '#3B82F6',
  },
  buttonSecondary: {
    backgroundColor: '#6B7280',
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  buttonFullWidth: {
    width: '100%',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: responsiveFontSize(16),
    fontWeight: '600',
  },
  buttonTextPrimary: {
    color: '#FFFFFF',
  },
  buttonTextSecondary: {
    color: '#FFFFFF',
  },
  buttonTextOutline: {
    color: '#3B82F6',
  },
  
  // Input styles
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: responsiveFontSize(16),
    backgroundColor: '#FFFFFF',
    minHeight: 48,
  },
  inputMultiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  
  // Card styles
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    marginVertical: 8,
  },
  
  // Container styles
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
});
