import HomeScreen from '../src/screens/HomeScreen';
import ProtectedScreen from '../src/components/ProtectedScreen';

export default function ProtectedHome() {
	return (
		<ProtectedScreen>
			<HomeScreen />
		</ProtectedScreen>
	);
}
