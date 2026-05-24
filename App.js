import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, View } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';

// Importación de Pantallas
import AuthScreen from './src/screens/AuthScreen';
import DocenteScreen from './src/screens/DocenteScreen';
import EstudianteScreen from './src/screens/EstudianteScreen';

export default function App() {
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    verificarSesion();
  }, []);

  const verificarSesion = async () => {
    try {
      const roleGuardado = await AsyncStorage.getItem('userRole');
      if (roleGuardado) {
        setUserRole(roleGuardado);
      }
    } catch (e) {
      console.log('Error al restaurar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    setUserRole(null);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <PaperProvider>
      <SafeAreaView style={styles.safeArea}>
        {userRole === null && (
          <AuthScreen onLoginSuccess={(role) => setUserRole(role)} />
        )}
        {userRole === 'Docente' && (
          <DocenteScreen onLogout={handleLogout} />
        )}
        {userRole === 'Estudiante' && (
          <EstudianteScreen onLogout={handleLogout} />
        )}
      </SafeAreaView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});