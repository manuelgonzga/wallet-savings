import { Redirect } from 'expo-router';

export default function AppIndex() {
  // Redirige la raíz a /root (dashboard principal)
  return <Redirect href="/root" />;
}
