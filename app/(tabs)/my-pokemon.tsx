import { useAuth } from '@/src/context/authContext';
import { getTypeColor, TYPE_COLORS } from '@/src/utils/colors';
import * as ImagePicker from 'expo-image-picker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import * as pokemonApi from '../../src/services/pokemonApi';

interface CustomPokemon {
  id: string;
  name: string;
  type: string;
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
  description: string;
  userId: string;
  imageUrl?: string;
  height: string;
  weight: string;
  abilities: string[];
  evolutions?: Array<{ id: string; name: string; level?: string }>;
}

const POKEMON_TYPES = Object.keys(TYPE_COLORS);

export default function MyPokemonScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { editId } = useLocalSearchParams();
  const [myPokemon, setMyPokemon] = useState<CustomPokemon[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPokemon, setEditingPokemon] = useState<CustomPokemon | null>(null);
  
  // Form states
  const [name, setName] = useState('');
  const [customId, setCustomId] = useState('');
  const [type, setType] = useState('normal');
  const [hp, setHp] = useState('100');
  const [attack, setAttack] = useState('50');
  const [defense, setDefense] = useState('50');
  const [specialAttack, setSpecialAttack] = useState('50');
  const [specialDefense, setSpecialDefense] = useState('50');
  const [speed, setSpeed] = useState('50');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [height, setHeight] = useState('1.0');
  const [weight, setWeight] = useState('10.0');
  const [ability1, setAbility1] = useState('');
  const [ability2, setAbility2] = useState('');
  const [evolutionId, setEvolutionId] = useState('');
  const [evolutionName, setEvolutionName] = useState('');
  const [evolutionLevel, setEvolutionLevel] = useState('');

  useEffect(() => {
    if (user) {
      loadPokemon();
    }
  }, [user]);

  // Monitor when myPokemon state changes
  useEffect(() => {
    console.log('🔔 myPokemon state changed! New count:', myPokemon.length);
    if (myPokemon.length > 0) {
      console.log('🔔 First pokemon:', myPokemon[0].name);
    }
  }, [myPokemon]);

  // Si viene un parámetro editId, cargar ese Pokémon para editar
  useEffect(() => {
    if (editId && myPokemon.length > 0) {
      console.log('🔧 Loading pokemon for editing with ID:', editId);
      const pokemonToEdit = myPokemon.find(p => p.id === editId);
      if (pokemonToEdit) {
        console.log('✅ Found pokemon to edit:', pokemonToEdit.name);
        // Cargar el formulario con los datos del Pokémon
        setName(pokemonToEdit.name);
        setCustomId(pokemonToEdit.id);
        setType(pokemonToEdit.type);
        setHp(pokemonToEdit.hp.toString());
        setAttack(pokemonToEdit.attack.toString());
        setDefense(pokemonToEdit.defense.toString());
        setSpecialAttack(pokemonToEdit.specialAttack.toString());
        setSpecialDefense(pokemonToEdit.specialDefense.toString());
        setSpeed(pokemonToEdit.speed.toString());
        setDescription(pokemonToEdit.description);
        setImageUrl(pokemonToEdit.imageUrl || '');
        setHeight(pokemonToEdit.height);
        setWeight(pokemonToEdit.weight);
        setAbility1(pokemonToEdit.abilities?.[0] || '');
        setAbility2(pokemonToEdit.abilities?.[1] || '');
        setEditingPokemon(pokemonToEdit);
        setModalVisible(true);
      } else {
        console.log('❌ Pokemon not found:', editId);
      }
    }
  }, [editId, myPokemon]);

  const loadPokemon = async (retries = 0) => {
    try {
      if (!user?.name) return;
      console.log('🔍 Loading pokemon for user:', user.name, retries > 0 ? `(retry ${retries})` : '');
      const pokemons = await pokemonApi.getPokemonByUser(user.name);
      console.log('📦 Pokemons received:', pokemons);
      console.log('📦 Pokemons is array?:', Array.isArray(pokemons));
      console.log('📊 Setting myPokemon state with', pokemons.length, 'pokemon(s)');
      
      // Create a new array to ensure React detects the change
      const newPokemonList = [...pokemons];
      setMyPokemon(newPokemonList);
      console.log('✅ myPokemon state update triggered');
      
      // If we got no pokemon and this is a retry situation, try again
      if (pokemons.length === 0 && retries < 3) {
        console.log('⏳ No pokemon found, retrying in 500ms...');
        await new Promise(resolve => setTimeout(resolve, 500));
        await loadPokemon(retries + 1);
      }
    } catch (error) {
      console.error('Error loading pokemon:', error);
      Alert.alert('Error', 'No se pudieron cargar los Pokémon');
    }
  };

  const resetForm = () => {
    setName('');
    setCustomId('');
    setType('normal');
    setHp('100');
    setAttack('50');
    setDefense('50');
    setSpecialAttack('50');
    setSpecialDefense('50');
    setSpeed('50');
    setDescription('');
    setImageUrl('');
    setHeight('1.0');
    setWeight('10.0');
    setAbility1('');
    setAbility2('');
    setEvolutionId('');
    setEvolutionName('');
    setEvolutionLevel('');
    setEditingPokemon(null);
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permiso requerido', 'Necesitas dar permiso para acceder a las fotos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setImageUrl(base64Image);
    }
  };

  const handleOpenCreate = () => {
    resetForm();
    setModalVisible(true);
  };

  const handleOpenEdit = (pokemon: CustomPokemon) => {
    setEditingPokemon(pokemon);
    setName(pokemon.name);
    setCustomId(pokemon.id);
    setType(pokemon.type);
    setHp(pokemon.hp.toString());
    setAttack(pokemon.attack.toString());
    setDefense(pokemon.defense.toString());
    setSpecialAttack(pokemon.specialAttack?.toString() || '50');
    setSpecialDefense(pokemon.specialDefense?.toString() || '50');
    setSpeed(pokemon.speed?.toString() || '50');
    setDescription(pokemon.description);
    setImageUrl(pokemon.imageUrl || '');
    setHeight(pokemon.height || '1.0');
    setWeight(pokemon.weight || '10.0');
    setAbility1(pokemon.abilities?.[0] || '');
    setAbility2(pokemon.abilities?.[1] || '');
    setEvolutionId(pokemon.evolutions?.[0]?.id || '');
    setEvolutionName(pokemon.evolutions?.[0]?.name || '');
    setEvolutionLevel(pokemon.evolutions?.[0]?.level || '');
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return;
    }

    if (!customId.trim()) {
      Alert.alert('Error', 'El ID es obligatorio');
      return;
    }

    if (!user || !user.name) {
      Alert.alert('Error', 'Usuario no válido');
      return;
    }

    try {
      const abilities = [ability1, ability2].filter(a => a.trim() !== '');
      
      const evolutions: Array<{ id: string; name: string; level?: string }> = [];
      if (evolutionId.trim() && evolutionName.trim()) {
        evolutions.push({
          id: evolutionId.trim(),
          name: evolutionName.trim(),
          level: evolutionLevel.trim() || undefined,
        });
      }

      const pokemonData = {
        id: customId,
        name: name.trim(),
        type,
        hp: parseInt(hp) || 100,
        attack: parseInt(attack) || 50,
        defense: parseInt(defense) || 50,
        specialAttack: parseInt(specialAttack) || 50,
        specialDefense: parseInt(specialDefense) || 50,
        speed: parseInt(speed) || 50,
        description: description.trim(),
        userId: user!.name,
        imageUrl,
        height,
        weight,
        abilities,
        evolutions: evolutions.length > 0 ? evolutions : undefined,
      };
      
      console.log('👤 UserId being sent:', pokemonData.userId);

      if (editingPokemon) {
        // UPDATE
        console.log('📝 Updating pokemon:', editingPokemon.id);
        
        // Si el ID cambió, necesitamos eliminar el viejo y crear uno nuevo
        if (editingPokemon.id !== customId) {
          console.log('🔄 ID cambió de', editingPokemon.id, 'a', customId);
          // Primero eliminar el viejo
          await pokemonApi.deletePokemon(editingPokemon.id);
          // Luego crear el nuevo con el nuevo ID
          pokemonData.id = customId;
          await pokemonApi.createPokemon(pokemonData);
          Alert.alert('¡Éxito!', 'Pokémon actualizado correctamente (ID modificado)');
        } else {
          // Si el ID no cambió, solo actualizar
          await pokemonApi.updatePokemon(editingPokemon.id, pokemonData);
          Alert.alert('¡Éxito!', 'Pokémon actualizado correctamente');
        }
      } else {
        // CREATE
        console.log('✨ Creating pokemon with data:', pokemonData);
        const response = await pokemonApi.createPokemon(pokemonData);
        console.log('✨ Pokemon created response:', response);
        Alert.alert('¡Éxito!', 'Pokémon creado correctamente');
      }

      console.log('🔄 Reloading pokemon list...');
      await loadPokemon();
      
      // Force a small delay to ensure state updates propagate
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log('🎉 Pokemon list reloaded successfully');
      console.log('🎉 Current myPokemon state length:', myPokemon.length);
      
      setModalVisible(false);
      resetForm();
    } catch (error: any) {
      console.error('Error saving pokemon:', error);
      Alert.alert('Error', error.message || 'No se pudo guardar el Pokémon');
    }
  };

  const handleDelete = (pokemon: CustomPokemon) => {
    Alert.alert(
      'Eliminar Pokémon',
      `¿Estás seguro de eliminar a ${pokemon.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await pokemonApi.deletePokemon(pokemon.id);
              await loadPokemon();
              Alert.alert('¡Éxito!', 'Pokémon eliminado correctamente');
            } catch (error: any) {
              console.error('Error deleting pokemon:', error);
              Alert.alert('Error', error.message || 'No se pudo eliminar el Pokémon');
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert('Cerrar Sesión', '¿Estás seguro de cerrar sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar Sesión',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/auth/login');
        },
      },
    ]);
  };

  const StatBar = ({ label, value, color }: { label: string; value: number; color: string }) => {
    const percentage = Math.min((value / 255) * 100, 100);
    return (
      <View style={styles.statBar}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{value}</Text>
        <View style={styles.barContainer}>
          <View style={[styles.barFill, { width: `${percentage}%`, backgroundColor: color }]} />
        </View>
      </View>
    );
  };

  const renderPokemon = ({ item }: { item: CustomPokemon }) => (
    <View style={[styles.card, { backgroundColor: getTypeColor(item.type) }]}>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={styles.pokemonImageCard} />
          ) : (
            <View style={styles.pokemonImagePlaceholder}>
              <Text style={styles.placeholderText}>?</Text>
            </View>
          )}
          <View>
            <Text style={styles.pokemonName}>{item.name}</Text>
            <Text style={styles.pokemonId}>ID: #{item.id}</Text>
            <View style={styles.typeTag}>
              <Text style={styles.typeText}>{item.type}</Text>
            </View>
            <View style={styles.physicalStats}>
              <Text style={styles.physicalStatText}>⬆️ {item.height || '1.0'} m</Text>
              <Text style={styles.physicalStatText}>⚖️ {item.weight || '10.0'} kg</Text>
            </View>
          </View>
        </View>
      </View>

      {item.abilities && item.abilities.length > 0 && (
        <View style={styles.abilitiesContainer}>
          <Text style={styles.abilitiesTitle}>Habilidades:</Text>
          {item.abilities.map((ability, index) => (
            <Text key={index} style={styles.abilityText}>• {ability}</Text>
          ))}
        </View>
      )}

      {item.evolutions && item.evolutions.length > 0 && (
        <View style={styles.evolutionsContainer}>
          <Text style={styles.evolutionsTitle}>Evoluciona a:</Text>
          {item.evolutions.map((evolution, index) => (
            <View key={index} style={styles.evolutionItem}>
              <Text style={styles.evolutionText}>
                🔄 {evolution.name} (#{evolution.id})
                {evolution.level && ` - Nivel ${evolution.level}`}
              </Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.statsSection}>
        <Text style={styles.statsTitle}>Estadísticas Base</Text>
        <StatBar label="HP" value={item.hp} color="#FF5959" />
        <StatBar label="ATTACK" value={item.attack} color="#F5AC78" />
        <StatBar label="DEFENSE" value={item.defense} color="#FAE078" />
        <StatBar label="SP. ATK" value={item.specialAttack || 50} color="#9DB7F5" />
        <StatBar label="SP. DEF" value={item.specialDefense || 50} color="#A7DB8D" />
        <StatBar label="SPEED" value={item.speed || 50} color="#FA92B2" />
      </View>
      
      {item.description && (
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
      )}

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => handleOpenEdit(item)}
        >
          <Text style={styles.actionButtonText}>✏️ Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDelete(item)}
        >
          <Text style={styles.actionButtonText}>🗑️ Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (!user) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>Debes iniciar sesión</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.push('/auth/login')}>
          <Text style={styles.buttonText}>Iniciar Sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Mis Pokémon</Text>
          <Text style={styles.headerSubtitle}>
            {myPokemon.length} Pokémon creados por {user.name}
          </Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      {myPokemon.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No tienes Pokémon creados</Text>
          <TouchableOpacity style={styles.button} onPress={handleOpenCreate}>
            <Text style={styles.buttonText}>Crear Mi Primer Pokémon</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={myPokemon}
            renderItem={renderPokemon}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
          />
          <TouchableOpacity style={styles.fab} onPress={handleOpenCreate}>
            <Text style={styles.fabText}>+</Text>
          </TouchableOpacity>
        </>
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.modalTitle}>
              {editingPokemon ? 'Editar Pokémon' : 'Crear Pokémon'}
            </Text>

            <View style={styles.imageSection}>
              <Text style={styles.label}>Imagen del Pokémon</Text>
              <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
                {imageUrl ? (
                  <Image source={{ uri: imageUrl }} style={styles.pickedImage} />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Text style={styles.imagePlaceholderText}>📷 Seleccionar Imagen</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nombre *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: Flamezard"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>ID del Pokémon *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: 1000"
                value={customId}
                onChangeText={setCustomId}
                keyboardType="numeric"
                editable={true}
              />
              <Text style={styles.helperText}>
                {'Ingresa un número único para tu Pokémon'}
              </Text>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Tipo *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.typesRow}>
                  {POKEMON_TYPES.map((t) => (
                    <TouchableOpacity
                      key={t}
                      style={[
                        styles.typeButton,
                        {
                          backgroundColor: type === t ? getTypeColor(t) : '#F5F5F5',
                        },
                      ]}
                      onPress={() => setType(t)}
                    >
                      <Text
                        style={[
                          styles.typeButtonText,
                          { color: type === t ? '#fff' : '#666' },
                        ]}
                      >
                        {t}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statInput}>
                <Text style={styles.label}>Altura (m)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1.0"
                  value={height}
                  onChangeText={setHeight}
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.statInput}>
                <Text style={styles.label}>Peso (kg)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="10.0"
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Habilidades</Text>
              <TextInput
                style={styles.input}
                placeholder="Habilidad 1"
                value={ability1}
                onChangeText={setAbility1}
              />
              <TextInput
                style={[styles.input, { marginTop: 10 }]}
                placeholder="Habilidad 2"
                value={ability2}
                onChangeText={setAbility2}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Evolución</Text>
              <Text style={styles.helperText}>
                Ingresa el ID y nombre del Pokémon al que evoluciona
              </Text>
              <View style={styles.statsRow}>
                <View style={styles.statInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="ID (ej: 2)"
                    value={evolutionId}
                    onChangeText={setEvolutionId}
                    keyboardType="numeric"
                  />
                </View>
                <View style={[styles.statInput, { flex: 2 }]}>
                  <TextInput
                    style={styles.input}
                    placeholder="Nombre (ej: Ivysaur)"
                    value={evolutionName}
                    onChangeText={setEvolutionName}
                  />
                </View>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Nivel de evolución (opcional)"
                value={evolutionLevel}
                onChangeText={setEvolutionLevel}
                keyboardType="numeric"
              />
            </View>

            <Text style={styles.sectionTitle}>Estadísticas Base</Text>
            <View style={styles.statsRow}>
              <View style={styles.statInput}>
                <Text style={styles.label}>HP</Text>
                <TextInput
                  style={styles.input}
                  placeholder="100"
                  value={hp}
                  onChangeText={setHp}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.statInput}>
                <Text style={styles.label}>Attack</Text>
                <TextInput
                  style={styles.input}
                  placeholder="50"
                  value={attack}
                  onChangeText={setAttack}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.statInput}>
                <Text style={styles.label}>Defense</Text>
                <TextInput
                  style={styles.input}
                  placeholder="50"
                  value={defense}
                  onChangeText={setDefense}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statInput}>
                <Text style={styles.label}>Sp. Attack</Text>
                <TextInput
                  style={styles.input}
                  placeholder="50"
                  value={specialAttack}
                  onChangeText={setSpecialAttack}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.statInput}>
                <Text style={styles.label}>Sp. Defense</Text>
                <TextInput
                  style={styles.input}
                  placeholder="50"
                  value={specialDefense}
                  onChangeText={setSpecialDefense}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.statInput}>
                <Text style={styles.label}>Speed</Text>
                <TextInput
                  style={styles.input}
                  placeholder="50"
                  value={speed}
                  onChangeText={setSpeed}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Descripción</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe a tu Pokémon..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>
                  {editingPokemon ? 'Actualizar' : 'Crear'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#DC0A2D',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 5,
  },
  logoutButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 20,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#DC0A2D',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  list: {
    padding: 15,
  },
  card: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  pokemonImageCard: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  pokemonImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 40,
    color: '#fff',
  },
  pokemonName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 3,
  },
  pokemonId: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 5,
  },
  typeTag: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 5,
  },
  typeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  physicalStats: {
    flexDirection: 'row',
    gap: 10,
  },
  physicalStatText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  abilitiesContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 10,
    borderRadius: 10,
    marginBottom: 15,
  },
  abilitiesTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 5,
  },
  abilityText: {
    color: '#fff',
    fontSize: 13,
  },
  evolutionsContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 10,
    borderRadius: 10,
    marginBottom: 15,
  },
  evolutionsTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 5,
  },
  evolutionItem: {
    paddingVertical: 3,
  },
  evolutionText: {
    color: '#fff',
    fontSize: 13,
  },
  statsSection: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  statsTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 10,
  },
  statBar: {
    marginBottom: 10,
  },
  statLabel: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  statValue: {
    position: 'absolute',
    right: 0,
    top: 0,
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  barContainer: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  description: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontStyle: 'italic',
    marginBottom: 15,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  deleteButton: {
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#DC0A2D',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  fabText: {
    fontSize: 30,
    color: '#fff',
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  imageSection: {
    marginBottom: 20,
    alignItems: 'center',
  },
  imagePickerButton: {
    width: 150,
    height: 150,
    borderRadius: 75,
    overflow: 'hidden',
  },
  pickedImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#DC0A2D',
    borderStyle: 'dashed',
  },
  imagePlaceholderText: {
    color: '#999',
    fontSize: 16,
  },
  inputContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  helperText: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
    fontStyle: 'italic',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    marginTop: 10,
  },
  typesRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 5,
  },
  typeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  typeButtonText: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  statInput: {
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    marginBottom: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
  },
  saveButton: {
    backgroundColor: '#DC0A2D',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
    fontSize: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});