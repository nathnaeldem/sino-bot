import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  text?: string;
  color?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  text,
  color,
}) => {
  const { theme } = useTheme();

  return (
    <View style={{
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.lg,
    }}>
      <ActivityIndicator
        size={size}
        color={color || theme.colors.primary}
      />
      {text && (
        <Text style={{
          marginTop: theme.spacing.md,
          fontSize: theme.fontSize.md,
          color: theme.colors.textSecondary,
          textAlign: 'center',
        }}>
          {text}
        </Text>
      )}
    </View>
  );
};
