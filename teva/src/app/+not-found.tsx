import { Redirect } from 'expo-router';

// Any unknown address (for example when the web build is hosted under a sub-path) opens the reading tab.
export default function NotFound() {
  return <Redirect href="/" />;
}
