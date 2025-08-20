import { useState, useEffect } from 'react';
import { Dimensions, Platform } from 'react-native';

export const useMobileOptimization = () => {
  const [screenData, setScreenData] = useState(Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenData(window);
    });

    return () => subscription?.remove();
  }, []);

  const isMobile = screenData.width < 768;
  const isTablet = screenData.width >= 768 && screenData.width < 1024;
  const isDesktop = screenData.width >= 1024;
  const isWeb = Platform.OS === 'web';

  return {
    isMobile,
    isTablet,
    isDesktop,
    isWeb,
    screenWidth: screenData.width,
    screenHeight: screenData.height,
    // Mobile-specific styling helpers
    getMobileStyle: (mobileStyle: any, desktopStyle: any = {}) => 
      isMobile ? { ...desktopStyle, ...mobileStyle } : desktopStyle,
    // Touch-friendly sizing
    getTouchSize: (baseSize: number) => isMobile ? Math.max(baseSize, 44) : baseSize,
    // Responsive padding
    getResponsivePadding: (mobile: number, desktop: number) => isMobile ? mobile : desktop,
    // Platform-specific styles
    getPlatformStyle: (webStyle: any, nativeStyle: any = {}) =>
      isWeb ? { ...nativeStyle, ...webStyle } : nativeStyle,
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