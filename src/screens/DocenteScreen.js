import { useEffect, useState } from 'react';
import { Alert, FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, FAB, IconButton, Modal, Portal, Text, TextInput } from 'react-native-paper';
import { api, endpoints } from '../services/api';

export default function DocenteScreen({ onLogout }) {
  const [recursos, setRecursos] = useState([]);
  const [visible, setVisible] = useState(false);
  
  // Estados para el Formulario (Crear/Editar)
  const [idEditando, setIdEditando] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tipo, setTipo] = useState('');
  const [enlace, setEnlace] = useState('');
  const [imagen, setImagen] = useState('');

  useEffect(() => {
    cargarRecursos();
  }, []);

  const cargarRecursos = async () => {
    try {
      const response = await api.get(endpoints.recursos);
      setRecursos(response.data);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los recursos');
    }
  };

  const abrirFormulario = (recurso = null) => {
    if (recurso) {
      setIdEditando(recurso.id);
      setTitulo(recurso.titulo);
      setDescripcion(recurso.descripcion);
      setTipo(recurso.tipo);
      setEnlace(recurso.enlace);
      setImagen(recurso.imagen);
    } else {
      setIdEditando(null);
      setTitulo('');
      setDescripcion('');
      setTipo('');
      setEnlace('');
      setImagen('');
    }
    setVisible(true);
  };

  const guardarRecurso = async () => {
    if (!titulo || !descripcion || !tipo || !enlace) {
      Alert.alert('Campos incompletos', 'Por favor llena los campos obligatorios');
      return;
    }

    const payload = {
      titulo,
      descripcion,
      tipo,
      enlace,
      imagen: imagen || 'https://via.placeholder.com/150',
      calificaciones: idEditando ? undefined : [] // Preserva las notas antiguas si es edición
    };

    try {
      if (idEditando) {
        await api.put(`${endpoints.recursos}/${idEditando}`, payload);
        Alert.alert('Éxito', 'Recurso modificado correctamente');
      } else {
        payload.calificaciones = [];
        await api.post(endpoints.recursos, payload);
        Alert.alert('Éxito', 'Recurso agregado correctamente');
      }
      setVisible(false);
      cargarRecursos();
    } catch (error) {
      Alert.alert('Error', 'Ocurrió un problema al guardar el recurso');
    }
  };

  const confirmarEliminacion = (id) => {
    if (window.confirm) {
      // Compatibilidad directa para entornos Expo Web
      const confirmar = window.confirm('¿Estás seguro de eliminar este recurso educativo?');
      if (confirmar) eliminarRecurso(id);
    } else {
      Alert.alert('Eliminar', '¿Estás seguro?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', onPress: () => eliminarRecurso(id) },
      ]);
    }
  };

  const eliminarRecurso = async (id) => {
    try {
      await api.delete(`${endpoints.recursos}/${id}`);
      cargarRecursos();
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar el recurso');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.headerTitle}>Panel de Control Docente</Text>
        <Button mode="outlined" onPress={onLogout} textColor="red">Salir</Button>
      </View>

      <FlatList
        data={recursos}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Cover source={{ uri: item.imagen }} />
            <Card.Title title={item.titulo} subtitle={`Categoría: ${item.tipo}`} />
            <Card.Content>
              <Text variant="bodyMedium">{item.descripcion}</Text>
            </Card.Content>
            <Card.Actions>
              <IconButton icon="pencil" onPress={() => abrirFormulario(item)} />
              <IconButton icon="delete" iconColor="red" onPress={() => confirmarEliminacion(item.id)} />
            </Card.Actions>
          </Card>
        )}
      />

      <Portal>
        <Modal visible={visible} onDismiss={() => setVisible(false)} contentContainerStyle={styles.modal}>
          <ScrollView>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {idEditando ? 'Modificar Recurso' : 'Nuevo Recurso Informativo'}
            </Text>
            <TextInput label="Título del Recurso" value={titulo} onChangeText={setTitulo} style={styles.input} mode="outlined" />
            <TextInput label="Descripción" value={descripcion} onChangeText={setDescripcion} multiline numberOfLines={3} style={styles.input} mode="outlined" />
            <TextInput label="Tipo (Libro, Video, Artículo)" value={tipo} onChangeText={setTipo} style={styles.input} mode="outlined" />
            <TextInput label="Enlace Web (URL)" value={enlace} onChangeText={setEnlace} style={styles.input} mode="outlined" />
            <TextInput label="URL de la Imagen Ilustrativa" value={imagen} onChangeText={setImagen} style={styles.input} mode="outlined" />
            <Button mode="contained" onPress={guardarRecurso} style={styles.saveButton}>Guardar Cambios</Button>
          </ScrollView>
        </Modal>
      </Portal>

      <FAB icon="plus" style={styles.fab} onPress={() => abrirFormulario(null)} label="Añadir Recurso" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#fff', elevation: 4 },
  headerTitle: { fontWeight: 'bold' },
  list: { padding: 16, pb: 100 },
  card: { marginBottom: 16 },
  modal: { backgroundColor: 'white', padding: 20, margin: 20, borderRadius: 8, maxWidth: 500, alignSelf: 'center', width: '90%' },
  modalTitle: { marginBottom: 15, fontWeight: 'bold' },
  input: { marginBottom: 12 },
  saveButton: { marginTop: 10 },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0 },
});