import { View, StyleSheet, ViewStyle } from 'react-native';
import { useAppContext } from '../../context/AppContext';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function Card({ children, style }: CardProps) {
  const { theme } = useAppContext();
  
  return (
    <View 
      style={[
        styles.card, 
        { 
          backgroundColor: theme.card,
          shadowColor: theme.text
        },
        style
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
}); 