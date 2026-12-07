import { Redirect } from 'expo-router';
import { AuthSession } from '../src/providers/AuthContext';

export default function Index() {
    const { isSession } = AuthSession();

    if (isSession === null) {
        return null;
    }

    return (
        <Redirect href={isSession ? '/(tabs)/usuarios' : '/login'} />
    );
}