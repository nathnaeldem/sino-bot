import React, { useState, useEffect } from 'react';
import { View, Text, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

export default function VerifyOTPScreen() {
  const { theme } = useTheme();
  const { verifyOTP, resendOTP } = useAuth();
  const { email } = useLocalSearchParams<{ email: string }>();
  const [otpCode, setOtpCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleVerifyOTP = async () => {
    if (!otpCode.trim()) {
      Alert.alert('Error', 'Please enter the OTP code');
      return;
    }

    if (!email) {
      Alert.alert('Error', 'Email not found');
      return;
    }

    setIsLoading(true);
    try {
      const result = await verifyOTP(email, otpCode);
      
      if (result.success) {
        Alert.alert('Success', 'Email verified successfully!', [
          { text: 'OK', onPress: () => router.push('/auth/login') }
        ]);
      } else {
        Alert.alert('Verification Failed', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!email) {
      Alert.alert('Error', 'Email not found');
      return;
    }

    setIsResending(true);
    try {
      const result = await resendOTP(email);
      
      if (result.success) {
        setCountdown(60);
        Alert.alert('Success', 'New OTP sent to your email');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to resend OTP');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={{ 
        flex: 1, 
        backgroundColor: theme.colors.background,
        justifyContent: 'center',
        padding: theme.spacing.lg 
      }}>
        <View style={{ marginBottom: theme.spacing.xl }}>
          <Text style={{
            fontSize: theme.fontSize.xxl,
            fontWeight: 'bold',
            color: theme.colors.text,
            textAlign: 'center',
            marginBottom: theme.spacing.sm,
          }}>
            Verify Email
          </Text>
          <Text style={{
            fontSize: theme.fontSize.md,
            color: theme.colors.textSecondary,
            textAlign: 'center',
          }}>
            Enter the 6-digit code sent to{'\n'}{email}
          </Text>
        </View>

        <Card>
          <Input
            label="Verification Code"
            placeholder="Enter 6-digit code"
            value={otpCode}
            onChangeText={setOtpCode}
            keyboardType="number-pad"
            maxLength={6}
            style={{ textAlign: 'center', fontSize: theme.fontSize.lg }}
          />

          <Button
            title="Verify Email"
            onPress={handleVerifyOTP}
            loading={isLoading}
            style={{ marginTop: theme.spacing.md }}
          />

          <View style={{
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: theme.spacing.lg,
          }}>
            <Text style={{
              fontSize: theme.fontSize.sm,
              color: theme.colors.textSecondary,
            }}>
              Didn't receive the code?{' '}
            </Text>
            <Button
              title={countdown > 0 ? `Resend (${countdown}s)` : 'Resend'}
              onPress={handleResendOTP}
              variant="outline"
              size="small"
              disabled={countdown > 0}
              loading={isResending}
            />
          </View>
        </Card>
      </View>
    </KeyboardAvoidingView>
  );
}
