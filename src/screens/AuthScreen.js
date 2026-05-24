import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, RadioButton, Text, TextInput } from 'react-native-paper';
import { api, endpoints } from '../services/api';

export default function AuthScreen({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Estudiante'); // Estudiante o Docente
  const [loading, setLoading] = useState(false);

  const validarContrasena = (pass) => {
    // 12 caracteres, 1 mayúscula, 1 minúscula, 1 número, 1 carácter especial
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{12,}$/;
    return regex.test(pass);
  };

  const handleAuth = async () => {
    console.log("¡Hiciste clic en el botón! Entrando a la función...");
    if (!email || !password) {
      Alert.alert('Error', 'Por favor llena todos los campos');
      return;
    }

    setLoading(false);

    if (isLogin) {
      // --- LÓGICA DE LOGIN ---
      try {
        const response = await api.get(endpoints.usuarios);
        const usuarioEncontrado = response.data.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );

        if (usuarioEncontrado) {
          await AsyncStorage.setItem('userRole', usuarioEncontrado.role);
          await AsyncStorage.setItem('userId', usuarioEncontrado.id);
          onLoginSuccess(usuarioEncontrado.role);
        } else {
          Alert.alert('Error', 'Credenciales incorrectas');
        }
      } catch (error) {
        Alert.alert('Error', 'No se pudo conectar con el servidor');
      }
    } else {
      // --- LÓGICA DE REGISTRO ---
      if (!validarContrasena(password)) {
        Alert.alert(
          'Contraseña Débil',
          'Debe tener mínimo 12 caracteres, una mayúscula, una minúscula, un número y un carácter especial (!@#$%^&*).'
        );
        return;
      }

      try {
        const nuevoUsuario = { email, password, role };
        await api.post(endpoints.usuarios, nuevoUsuario);
        Alert.alert('Éxito', 'Usuario creado. Ahora puedes iniciar sesión.');
        setIsLogin(true);
      } catch (error) {
        Alert.alert('Error', 'No se pudo registrar el usuario');
      }
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card style={styles.card}>
        <Card.Title title={isLogin ? 'Iniciar Sesión' : 'Registro de Usuario'} titleStyle={styles.title} />
        <Card.Content>
          <TextInput label="Correo Electrónico" value={email} onChangeText={setEmail} mode="outlined" style={styles.input} keyboardType="email-address" autoCapitalize="none" />
          <TextInput label="Contraseña" value={password} onChangeText={setPassword} mode="outlined" secureTextEntry style={styles.input} autoCapitalize="none" />
          
          {!isLogin && (
            <View style={styles.roleContainer}>
              <Text variant="bodyMedium">Selecciona tu Rol:</Text>
              <RadioButton.Group onValueChange={(value) => setRole(value)} value={role}>
                <View style={styles.radioItem}>
                  <RadioButton value="Estudiante" />
                  <Text>Estudiante</Text>
                </View>
                <View style={styles.radioItem}>
                  <RadioButton value="Docente" />
                  <Text>Docente</Text>
                </View>
              </RadioButton.Group>
            </View>
          )}

          <Button mode="contained" onPress={handleAuth} style={styles.button}>
            {isLogin ? 'Entrar' : 'Registrarme'}
          </Button>

          <Button onPress={() => setIsLogin(!isLogin)} style={styles.switchButton}>
            {isLogin ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia Sesión'}
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5', alignItems: 'center' },
  card: { width: '100%', maxWidth: 450, padding: 10 },
  title: { textAlign: 'center', fontWeight: 'bold' },
  input: { marginBottom: 15 },
  roleContainer: { marginVertical: 10 },
  radioItem: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
  button: { marginTop: 15, paddingVertical: 4 },
  switchButton: { marginTop: 10 },
});