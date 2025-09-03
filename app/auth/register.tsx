import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

export default function RegisterScreen() {
  const { theme } = useTheme();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone_number: '',
    email: '',
    password: '',
    confirmPassword: '',
    user_type: 'buyer' as 'buyer' | 'transporter',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.phone_number.trim()) {
      newErrors.phone_number = 'Phone number is required';
    } else if (!/^(\+251|0)?9\d{8}$/.test(formData.phone_number)) {
      newErrors.phone_number = 'Please enter a valid Ethiopian phone number';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const result = await register({
        name: formData.name.trim(),
        phone_number: formData.phone_number.trim(),
        email: formData.email.trim(),
        password: formData.password,
        user_type: formData.user_type,
      });
      
      if (result.success) {
        router.push({
          pathname: '/auth/verify-otp',
          params: { email: formData.email }
        });
      } else {
        Alert.alert('Registration Failed', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        style={{ 
          flex: 1, 
          backgroundColor: theme.colors.background 
        }}
        contentContainerStyle={{ 
          flexGrow: 1, 
          padding: theme.spacing.lg 
        }}
      >
        <View style={{ marginBottom: theme.spacing.xl, marginTop: theme.spacing.xl }}>
          <Text style={{
            fontSize: theme.fontSize.xxl,
            fontWeight: 'bold',
            color: theme.colors.text,
            textAlign: 'center',
            marginBottom: theme.spacing.sm,
          }}>
            Create Account
          </Text>
          <Text style={{
            fontSize: theme.fontSize.md,
            color: theme.colors.textSecondary,
            textAlign: 'center',
          }}>
            Join SinoBot marketplace
          </Text>
        </View>

        <Card>
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            error={errors.name}
            required
          />

          <Input
            label="Phone Number"
            placeholder="e.g., +251912345678"
            value={formData.phone_number}
            onChangeText={(text) => setFormData({ ...formData, phone_number: text })}
            keyboardType="phone-pad"
            error={errors.phone_number}
            required
          />

          <Input
            label="Email"
            placeholder="Enter your email"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
            required
          />

          <View style={{ marginBottom: theme.spacing.md }}>
            <Text style={{
              fontSize: theme.fontSize.sm,
              fontWeight: '600',
              color: theme.colors.text,
              marginBottom: theme.spacing.sm,
            }}>
              Account Type <Text style={{ color: theme.colors.error }}>*</Text>
            </Text>
            <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
              <Button
                title="Buyer"
                onPress={() => setFormData({ ...formData, user_type: 'buyer' })}
                variant={formData.user_type === 'buyer' ? 'primary' : 'outline'}
                size="small"
                style={{ flex: 1 }}
              />
              <Button
                title="Transporter"
                onPress={() => setFormData({ ...formData, user_type: 'transporter' })}
                variant={formData.user_type === 'transporter' ? 'primary' : 'outline'}
                size="small"
                style={{ flex: 1 }}
              />
            </View>
          </View>

          <Input
            label="Password"
            placeholder="Enter your password"
            value={formData.password}
            onChangeText={(text) => setFormData({ ...formData, password: text })}
            secureTextEntry
            error={errors.password}
            required
          />

          <Input
            label="Confirm Password"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
            secureTextEntry
            error={errors.confirmPassword}
            required
          />

          <Button
            title="Create Account"
            onPress={handleRegister}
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
              Already have an account?{' '}
            </Text>
            <Button
              title="Sign In"
              onPress={() => router.push('/auth/login')}
              variant="outline"
              size="small"
            />
          </View>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
