import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { styles } from '../assets/styles/home.styles'
import { COLORS } from "@/constants/colors"

const SafeScreen = ({ children }) => {

    const insets = useSafeAreaInsets();

    return (
    <View style={[styles.safeScreenContainer, {paddingTop: insets.top}]}>
        {children}
    </View>
    );
};



export default SafeScreen