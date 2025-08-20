
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
          backgroundColor: '#f8f9fa'
        }}>
          <Text style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: '#dc3545',
            textAlign: 'center',
            marginBottom: 16
          }}>
            Something went wrong
          </Text>
          <Text style={{
            fontSize: 16,
            color: '#6c757d',
            textAlign: 'center',
            marginBottom: 24
          }}>
            We're sorry, but something unexpected happened.
          </Text>
          <TouchableOpacity
            onPress={() => this.setState({ hasError: false, error: undefined })}
            style={{
              backgroundColor: '#007bff',
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: 8
            }}
          >
            <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}
