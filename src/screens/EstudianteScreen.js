import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Linking, StyleSheet, View } from 'react-native';
import { Button, Card, IconButton, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { api, endpoints } from '../services/api';

export default function EstudianteScreen({ onLogout }) {
  const [recursos, setRecursos] = useState([]);
  const [recursosFiltrados, setRecursosFiltrados] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [favoritos, setFavoritos] = useState([]);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const res = await api.get(endpoints.recursos);
      setRecursos(res.data);
      setRecursosFiltrados(res.data);

      const favsLocales = await AsyncStorage.getItem('favoritos');
      if (favsLocales) setFavoritos(JSON.parse(favsLocales));
    } catch (error) {
      Alert.alert('Error', 'No se pudo obtener el catálogo de recursos');
    }
  };

  // Filtrado y Búsqueda combinados
  useEffect(() => {
    let resultado = recursos.filter((item) => {
      const cumpleBusqueda =
        item.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
        item.id.toString() === busqueda;
      
      const cumpleFiltro =
        filtroTipo === 'todos' || item.tipo.toLowerCase() === filtroTipo.toLowerCase();

      return cumpleBusqueda && cumpleFiltro;
    });
    setRecursosFiltrados(resultado);
  }, [busqueda, filtroTipo, recursos]);

  const toggleFavorito = async (id) => {
    let nuevosFavs = [...favoritos];
    if (nuevosFavs.includes(id)) {
      nuevosFavs = nuevosFavs.filter((favId) => favId !== id);
    } else {
      nuevosFavs.push(id);
    }
    setFavoritos(nuevosFavs);
    await AsyncStorage.setItem('favoritos', JSON.stringify(nuevosFavs));
  };

  const calificarRecurso = async (recurso, estrellas) => {
    const calificacionesActuales = recurso.calificaciones || [];
    const nuevasCalificaciones = [...calificacionesActuales, estrellas];

    try {
      await api.put(`${endpoints.recursos}/${recurso.id}`, {
        calificaciones: nuevasCalificaciones,
      });
      Alert.alert('Gracias', `Calificaste este recurso con ${estrellas} estrellas`);
      cargarDatos(); // Refrescar interfaz para computar el nuevo promedio
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar tu calificación');
    }
  };

  const calcularPromedio = (calificaciones) => {
    if (!calificaciones || calificaciones.length === 0) return 'Sin calificaciones';
    const suma = calificaciones.reduce((acc, curr) => acc + curr, 0);
    return (suma / calificaciones.length).toFixed(1) + ' ★';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.headerTitle}>Biblioteca de Ingeniería</Text>
        <Button mode="outlined" onPress={onLogout}>Cerrar Sesión</Button>
      </View>

      <View style={styles.searchBarContainer}>
        <TextInput label="Buscar por Título o ID..." value={busqueda} onChangeText={setBusqueda} mode="outlined" style={styles.searchBar} left={<TextInput.Icon icon="magnify" />} />
        
        <SegmentedButtons
          value={filtroTipo}
          onValueChange={setFiltroTipo}
          buttons={[
            { value: 'todos', label: 'Todos' },
            { value: 'libro', label: 'Libros' },
            { value: 'video', label: 'Videos' },
            { value: 'articulo', label: 'Artículos' },
          ]}
          style={styles.filterButtons}
        />
      </View>

      <FlatList
        data={recursosFiltrados}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const esFav = favoritos.includes(item.id);
          return (
            <Card style={styles.card}>
              <Card.Cover source={{ uri: item.imagen }} />
              <Card.Title title={item.titulo} subtitle={`Rating Promedio: ${calcularPromedio(item.calificaciones)}`} />
              <Card.Content>
                <Text variant="bodyMedium" style={styles.desc}>{item.descripcion}</Text>
              </Card.Content>
              <Card.Actions style={styles.actions}>
                <IconButton icon={esFav ? 'heart' : 'heart-outline'} iconColor={esFav ? 'red' : 'gray'} onPress={() => toggleFavorito(item.id)} />
                <Button mode="contained-tonal" onPress={() => Linking.openURL(item.enlace)}>Ver Recurso</Button>
                
                {/* Selector rápido de Calificación */}
                <View style={styles.ratingRow}>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <IconButton key={num} icon="star" size={16} style={styles.starButton} iconColor="#ffb300" onPress={() => calificarRecurso(item, num)} />
                  ))}
                </View>
              </Card.Actions>
            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  headerTitle: { fontWeight: 'bold', color: '#1e3d59' },
  searchBarContainer: { padding: 16, backgroundColor: '#fff' },
  searchBar: { marginBottom: 10 },
  filterButtons: { marginTop: 5 },
  list: { padding: 16 },
  card: { marginBottom: 16, backgroundColor: '#fff' },
  desc: { color: '#666', marginBottom: 8 },
  actions: { justifyContent: 'space-between', flexWrap: 'wrap' },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  starButton: { margin: -4 },
});