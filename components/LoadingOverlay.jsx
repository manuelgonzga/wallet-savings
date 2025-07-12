import { View, ActivityIndicator } from "react-native";

const LoadingOverlay = ({ visible = true, backgroundColor = '#F1F8E9' }) => {
  if (!visible) return null;
  
  return (
    <View style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: backgroundColor,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    }}>
      <ActivityIndicator size="large" color="#2E7D32" />
    </View>
  );
};

export default LoadingOverlay;
