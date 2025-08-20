import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import SocialAccountsManager from '../../components/SocialAccountsManager';

export default function SocialScreen() {
  const mockUserId = 'user_123'; // In a real app, this would come from authentication

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <SocialAccountsManager userId={mockUserId} />
    </SafeAreaView>
  );
}