import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { ThemeProvider } from 'styled-components/native';
import { darkTheme, lightTheme } from '../constants/theme';
import { PlacesProvider } from '../context/PlacesContext';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

  return (
    <ThemeProvider theme={theme}>
      <PlacesProvider>
        <StatusBar style={theme.dark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: theme.colors.background,
            },
            headerTintColor: theme.colors.text,
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            contentStyle: {
              backgroundColor: theme.colors.background,
            }
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="add-place"
            options={{
              presentation: 'modal',
              title: 'Adicionar Lugar',
              headerShown: true
            }}
          />
          <Stack.Screen
            name="edit-place"
            options={{
              presentation: 'modal',
              title: 'Editar Lugar',
              headerShown: true
            }}
          />
          <Stack.Screen
            name="view-place"
            options={{
              presentation: 'card',
              title: 'Detalhes do Lugar',
              headerShown: true
            }}
          />
        </Stack>
      </PlacesProvider>
    </ThemeProvider>
  );
}