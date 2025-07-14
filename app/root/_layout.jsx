import { Redirect } from 'expo-router';
import { useUser } from '@clerk/clerk-expo';
import { Stack } from "expo-router/stack";

export default function Layout() {
  const { isSignedIn, isLoaded } = useUser();

  if(!isLoaded) return null;

  if (!isSignedIn) {
    return <Redirect href={'../auth/sign-in'} />;
  }

  return <Stack screenOptions={{ headerShown: false }}/>;
}