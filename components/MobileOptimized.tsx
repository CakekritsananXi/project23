
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Mobile-optimized utilities with enhanced responsiveness
export const getMobileOptimizedStyles = () => {
  const isSmallScreen = screenWidth < 375;
  const isMediumScreen = screenWidth >= 375 && screenWidth < 414;
  const isLargeScreen = screenWidth >= 414;

  return {
    container: {
      flex: 1,
      paddingHorizontal: isSmallScreen ? 12 : isMediumScreen ? 16 : 20,
      paddingTop: isSmallScreen ? 16 : 20,
    },
    touchableArea: {
      minHeight: 48, // iOS HIG minimum touch target
      minWidth: 48,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: isSmallScreen ? 12 : 16,
      paddingVertical: 12,
    },
    text: {
      fontSize: isSmallScreen ? 14 : isMediumScreen ? 16 : 17,
      lineHeight: isSmallScreen ? 20 : isMediumScreen ? 24 : 25,
    },
    smallText: {
      fontSize: isSmallScreen ? 12 : isMediumScreen ? 13 : 14,
      lineHeight: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
    },
    largeText: {
      fontSize: isSmallScreen ? 18 : isMediumScreen ? 20 : 22,
      lineHeight: isSmallScreen ? 24 : isMediumScreen ? 28 : 30,
    },
    titleText: {
      fontSize: isSmallScreen ? 22 : isMediumScreen ? 24 : 28,
      lineHeight: isSmallScreen ? 28 : isMediumScreen ? 32 : 36,
    },
    input: {
      height: isSmallScreen ? 44 : 48,
      paddingHorizontal: isSmallScreen ? 12 : 16,
      borderWidth: 1,
      borderRadius: isSmallScreen ? 8 : 12,
      fontSize: isSmallScreen ? 15 : 16,
      lineHeight: isSmallScreen ? 18 : 20,
    },
    card: {
      borderRadius: isSmallScreen ? 12 : 16,
      padding: isSmallScreen ? 12 : 16,
      marginHorizontal: isSmallScreen ? 12 : 16,
      marginVertical: isSmallScreen ? 6 : 8,
    },
    section: {
      marginBottom: isSmallScreen ? 16 : 24,
    },
  };
};

// Mobile-optimized button component with enhanced touch feedback
export const MobileButton: React.FC<{
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
}> = ({ 
  title, 
  onPress, 
  variant = 'primary', 
  disabled = false, 
  size = 'medium',
  fullWidth = false 
}) => {
  const styles = getMobileOptimizedStyles();
  const isSmallScreen = screenWidth < 375;
  
  const getButtonHeight = () => {
    switch (size) {
      case 'small': return 36;
      case 'large': return isSmallScreen ? 48 : 52;
      default: return 44;
    }
  };

  const getButtonPadding = () => {
    switch (size) {
      case 'small': return isSmallScreen ? 12 : 16;
      case 'large': return isSmallScreen ? 20 : 24;
      default: return isSmallScreen ? 16 : 20;
    }
  };

  const getBackgroundColor = () => {
    if (variant === 'primary') return '#497552';
    if (variant === 'secondary') return '#F3F4F6';
    return 'transparent';
  };

  const getTextColor = () => {
    if (variant === 'primary') return '#FFFFFF';
    if (variant === 'secondary') return '#374151';
    return '#497552';
  };

  const getBorderStyle = () => {
    if (variant === 'outline') {
      return { borderWidth: 1, borderColor: '#497552' };
    }
    return {};
  };
  
  return (
    <TouchableOpacity
      style={[
        {
          height: getButtonHeight(),
          backgroundColor: getBackgroundColor(),
          borderRadius: isSmallScreen ? 8 : 12,
          paddingHorizontal: getButtonPadding(),
          justifyContent: 'center',
          alignItems: 'center',
          opacity: disabled ? 0.6 : 1,
          width: fullWidth ? '100%' : 'auto',
          minWidth: 48, // Ensure minimum touch target
        },
        getBorderStyle(),
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[
        size === 'small' ? styles.smallText : styles.text,
        { 
          color: getTextColor(), 
          fontWeight: '600',
          textAlign: 'center',
        }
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
