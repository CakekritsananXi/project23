
import { useState, useEffect } from 'react';
import { Dimensions } from 'react-native';
import { Platform } from 'expo-modules-core';

interface MobileOptimization {
  screenWidth: number;
  screenHeight: number;
  isSmallScreen: boolean;
  isMediumScreen: boolean;
  isLargeScreen: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  safeAreaPadding: {
    top: number;
    bottom: number;
  };
  responsivePadding: {
    horizontal: number;
    vertical: number;
  };
  responsiveFontSizes: {
    small: number;
    body: number;
    subtitle: number;
    title: number;
    largeTitle: number;
  };
  touchTargetSize: {
    minimum: number;
    recommended: number;
  };
}

export const useMobileOptimization = (): MobileOptimization => {
  const [dimensions, setDimensions] = useState(() => Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });

    return () => subscription?.remove();
  }, []);

  const { width, height } = dimensions;
  const isSmallScreen = width < 375;
  const isMediumScreen = width >= 375 && width < 414;
  const isLargeScreen = width >= 414;
  const isIOS = Platform.OS === 'ios';
  const isAndroid = Platform.OS === 'android';

  return {
    screenWidth: width,
    screenHeight: height,
    isSmallScreen,
    isMediumScreen,
    isLargeScreen,
    isIOS,
    isAndroid,
    safeAreaPadding: {
      top: isIOS ? 44 : 24,
      bottom: isIOS ? 34 : 16,
    },
    responsivePadding: {
      horizontal: isSmallScreen ? 12 : isMediumScreen ? 16 : 20,
      vertical: isSmallScreen ? 12 : 16,
    },
    responsiveFontSizes: {
      small: isSmallScreen ? 11 : 12,
      body: isSmallScreen ? 14 : isMediumScreen ? 16 : 17,
      subtitle: isSmallScreen ? 16 : isMediumScreen ? 18 : 20,
      title: isSmallScreen ? 20 : isMediumScreen ? 24 : 28,
      largeTitle: isSmallScreen ? 24 : isMediumScreen ? 28 : 32,
    },
    touchTargetSize: {
      minimum: 44, // iOS HIG and Android Material Design minimum
      recommended: 48, // Recommended size for better accessibility
    },
  };
};

// Utility function for responsive spacing
export const getResponsiveSpacing = (width: number) => ({
  xs: width < 375 ? 4 : 6,
  sm: width < 375 ? 8 : 12,
  md: width < 375 ? 12 : 16,
  lg: width < 375 ? 16 : 20,
  xl: width < 375 ? 20 : 24,
  xxl: width < 375 ? 24 : 32,
});

// Utility function for responsive border radius
export const getResponsiveBorderRadius = (width: number) => ({
  small: width < 375 ? 6 : 8,
  medium: width < 375 ? 8 : 12,
  large: width < 375 ? 12 : 16,
  extraLarge: width < 375 ? 16 : 20,
});
