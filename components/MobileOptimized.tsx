
import React from 'react';
import { Dimensions, Platform } from 'react-native';

export const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const isSmallScreen = screenWidth < 380;
export const isMediumScreen = screenWidth >= 380 && screenWidth < 768;
export const isLargeScreen = screenWidth >= 768;

export const MobileSpacing = {
  xs: isSmallScreen ? 4 : 8,
  sm: isSmallScreen ? 8 : 12,
  md: isSmallScreen ? 12 : 16,
  lg: isSmallScreen ? 16 : 20,
  xl: isSmallScreen ? 20 : 24,
  xxl: isSmallScreen ? 24 : 32,
};

export const MobileFontSizes = {
  xs: Platform.OS === 'ios' ? (isSmallScreen ? 11 : 12) : (isSmallScreen ? 10 : 11),
  sm: Platform.OS === 'ios' ? (isSmallScreen ? 13 : 14) : (isSmallScreen ? 12 : 13),
  md: Platform.OS === 'ios' ? (isSmallScreen ? 15 : 16) : (isSmallScreen ? 14 : 15),
  lg: Platform.OS === 'ios' ? (isSmallScreen ? 17 : 18) : (isSmallScreen ? 16 : 17),
  xl: Platform.OS === 'ios' ? (isSmallScreen ? 22 : 24) : (isSmallScreen ? 20 : 22),
  xxl: Platform.OS === 'ios' ? (isSmallScreen ? 26 : 28) : (isSmallScreen ? 24 : 26),
};

export const MobileHelpers = {
  getResponsivePadding: (base: number) => isSmallScreen ? base * 0.8 : base,
  getResponsiveIconSize: (size: number) => Platform.OS === 'ios' ? size + 2 : size,
  getMinTouchTarget: () => Platform.OS === 'ios' ? 44 : 48,
};
