import { View, ActivityIndicator } from "react-native"
import { COLORS } from "../constants/colors"

const PageLoader = () => {
    return(
        <View style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: COLORS.background, // #F1F8E9
        }}>
            <ActivityIndicator size="large" color="#2E7D32" />
        </View>
    );
};

export default PageLoader;