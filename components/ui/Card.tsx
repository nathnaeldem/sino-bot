import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: 'none' | 'small' | 'medium' | 'large';
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  padding = 'medium',
}) => {
  const { theme } = useTheme();

  const paddingStyles = {
    none: {},
    small: { padding: theme.spacing.sm },
    medium: { padding: theme.spacing.md },
    large: { padding: theme.spacing.lg },
  };

  const cardStyle = {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...paddingStyles[padding],
  };

  return (
    <View style={[cardStyle, style]}>
      {children}
    </View>
  );
};
