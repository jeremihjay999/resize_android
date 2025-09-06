import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useAppContext } from '../../context/AppContext';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  style,
  textStyle,
  disabled = false,
}: ButtonProps) {
  const { theme } = useAppContext();

  const buttonStyles = [
    styles.button,
    variant === 'primary' && { backgroundColor: theme.primary },
    variant === 'secondary' && { backgroundColor: theme.secondary },
    variant === 'outline' && { 
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.primary 
    },
    disabled && { 
      backgroundColor: theme.border,
      opacity: 0.7 
    },
    style,
  ];

  const textStyles = [
    styles.text,
    variant === 'primary' && { color: 'white' },
    variant === 'secondary' && { color: 'white' },
    variant === 'outline' && { color: theme.primary },
    disabled && { 
      color: theme.text,
      opacity: 0.7 
    },
    textStyle,
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Text style={textStyles}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 