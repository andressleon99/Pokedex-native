import { getPokemonDetail } from '@/src/context/PokeApi';
import * as pokemonApi from '@/src/services/pokemonApi';
import { getTypeColor, STAT_COLORS } from '@/src/utils/colors';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface PokemonDetail {
  id: number;
  originalId?: string; // Guardar el ID original para Pokémon personalizados
  name: string;
  image: string;
  types: string[];
  height: number;
  weight: number;
  stats: Array<{ name: string; value: number }>;
  abilities: string[];
  description?: string;
  isCustom?: boolean;
}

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
}

export default function DetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (id) {
      loadPokemonDetail();
    }
  }, [id]);

  useEffect(() => {
    if (pokemon) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [pokemon]);

  const loadPokemonDetail = async () => {
    try {
      setLoading(true);
      const pokemonId = String(id);

      // Intentar cargar como Pokémon personalizado primero
      console.log('🔍 Attempting to load as custom pokemon...');
      const customPokemon = await pokemonApi.getPokemonByIdFromDB(pokemonId);
      
      if (customPokemon) {
        console.log('✅ Loaded as custom pokemon');
        // Construir el objeto PokemonDetail directamente
        const pokemonDetail: PokemonDetail = {
          id: parseInt(customPokemon.id),
          originalId: customPokemon.id, // Guardar el ID original
          name: customPokemon.name,
          image: customPokemon.imageUrl || '',
          types: [customPokemon.type],
          height: parseFloat(customPokemon.height) || 1.0,
          weight: parseFloat(customPokemon.weight) || 10.0,
          stats: [
            { name: 'hp', value: customPokemon.hp },
            { name: 'attack', value: customPokemon.attack },
            { name: 'defense', value: customPokemon.defense },
            { name: 'special-attack', value: customPokemon.specialAttack },
            { name: 'special-defense', value: customPokemon.specialDefense },
            { name: 'speed', value: customPokemon.speed },
          ],
          abilities: customPokemon.abilities || [],
          description: customPokemon.description,
          isCustom: true,
        };
        setPokemon(pokemonDetail);
      } else {
        // Si no es custom, intentar como Pokémon de la API oficial
        console.log('🔄 Not found as custom, trying as official pokemon...');
        const data = await getPokemonDetail(Number(pokemonId));
        setPokemon(data);
      }
    } catch (error) {
      console.error('Error loading pokemon:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCustomPokemon = async (pokemonId: string) => {
    try {
      console.log('🔍 Loading custom pokemon with ID:', pokemonId);
      console.log('🔍 ID type:', typeof pokemonId, 'ID length:', pokemonId.length);
      const customPokemon = await pokemonApi.getPokemonByIdFromDB(pokemonId);

      if (customPokemon) {
        console.log('✅ Custom pokemon found:', customPokemon.name);
        const pokemonDetail: PokemonDetail = {
          id: parseInt(customPokemon.id),
          originalId: customPokemon.id, // Guardar el ID original
          name: customPokemon.name,
          image: customPokemon.imageUrl || '',
          types: [customPokemon.type],
          height: parseFloat(customPokemon.height) || 1.0,
          weight: parseFloat(customPokemon.weight) || 10.0,
          stats: [
            { name: 'hp', value: customPokemon.hp },
            { name: 'attack', value: customPokemon.attack },
            { name: 'defense', value: customPokemon.defense },
            { name: 'special-attack', value: customPokemon.specialAttack },
            { name: 'special-defense', value: customPokemon.specialDefense },
            { name: 'speed', value: customPokemon.speed },
          ],
          abilities: customPokemon.abilities || [],
          description: customPokemon.description,
          isCustom: true,
        };
        setPokemon(pokemonDetail);
      } else {
        console.log('❌ Custom pokemon not found with ID:', pokemonId);
        // No mostrar alerta aquí, dejar que el componente lo maneje
      }
    } catch (error) {
      console.error('❌ Error loading custom pokemon:', error);
      // No mostrar alerta aquí tampoco
    }
  };

  const handleDelete = () => {
    console.log('🗑️ handleDelete called, pokemon:', pokemon);
    console.log('🗑️ pokemon.isCustom:', pokemon?.isCustom);
    
    if (!pokemon || !pokemon.isCustom) {
      console.log('❌ Not a custom pokemon or pokemon is null');
      Alert.alert('Error', 'Solo puedes eliminar Pokémon personalizados');
      return;
    }

    // Mostrar el modal de confirmación
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      setIsDeleting(true);
      const pokemonId = pokemon?.originalId || String(id);
      console.log('🗑️ Deleting pokemon with ID:', pokemonId);
      await pokemonApi.deletePokemon(pokemonId);
      console.log('✅ Pokemon deleted successfully');
      setShowDeleteModal(false);
      Alert.alert('¡Éxito!', 'Pokémon eliminado correctamente', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      console.error('Error deleting pokemon:', error);
      Alert.alert('Error', error.message || 'No se pudo eliminar el Pokémon');
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDelete = () => {
    console.log('❌ Delete cancelled');
    setShowDeleteModal(false);
  };

  const handleEdit = () => {
    if (!pokemon || !pokemon.isCustom) {
      // Si no es personalizado, mostrar opción de crear una copia editable
      Alert.alert(
        'Editar Pokémon',
        'Este es un Pokémon oficial. ¿Quieres crear una versión personalizada para editarlo?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Crear Copia',
            onPress: () => createEditableCopy(),
          },
        ]
      );
      return;
    }
    // Si ya es personalizado, navegar a editar con el ID como parámetro
    router.push({
      pathname: '/my-pokemon',
      params: { editId: String(id) }
    });
  };

  const createEditableCopy = async () => {
    if (!pokemon) return;
    
    try {
      const customId = `${pokemon.id}_custom_${Date.now()}`;
      
      const newCustomPokemon = {
        id: customId,
        name: pokemon.name,
        type: pokemon.types[0],
        hp: pokemon.stats.find(s => s.name === 'hp')?.value || 100,
        attack: pokemon.stats.find(s => s.name === 'attack')?.value || 50,
        defense: pokemon.stats.find(s => s.name === 'defense')?.value || 50,
        specialAttack: pokemon.stats.find(s => s.name === 'special-attack')?.value || 50,
        specialDefense: pokemon.stats.find(s => s.name === 'special-defense')?.value || 50,
        speed: pokemon.stats.find(s => s.name === 'speed')?.value || 50,
        description: pokemon.description || '',
        userId: 'admin',
        imageUrl: pokemon.image,
        height: pokemon.height.toString(),
        weight: pokemon.weight.toString(),
        abilities: pokemon.abilities,
      };
      
      await pokemonApi.createPokemon(newCustomPokemon);
      
      Alert.alert(
        '¡Éxito!',
        'Se creó una copia editable del Pokémon. Ahora puedes editarlo en "Mis Pokémon".',
        [
          {
            text: 'Ir a Mis Pokémon',
            onPress: () => router.push('/my-pokemon'),
          },
        ]
      );
    } catch (error: any) {
      console.error('Error creating copy:', error);
      Alert.alert('Error', error.message || 'No se pudo crear la copia editable');
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#DC0A2D" />
        <Text style={styles.loadingText}>Cargando Pokémon...</Text>
      </View>
    );
  }

  if (!pokemon) {
    return (
      <View style={styles.loader}>
        <Text style={styles.errorText}>❌ No se pudo cargar el Pokémon</Text>
      </View>
    );
  }

  const mainColor = getTypeColor(pokemon.types[0]);

  console.log('🎯 Rendering detail screen, pokemon.isCustom:', pokemon.isCustom, 'pokemon:', pokemon.name);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.container}>
      <Animated.View 
        style={[
          styles.header, 
          { 
            backgroundColor: mainColor,
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        {pokemon.isCustom && (
          <View style={styles.customBadge}>
            <Text style={styles.customBadgeText}>⭐ PERSONALIZADO</Text>
          </View>
        )}
        <Text style={styles.pokemonId}>
          {pokemon.isCustom ? '⭐' : '#'}{pokemon.id.toString().padStart(3, '0')}
        </Text>
        <Text style={styles.pokemonName}>
          {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
        </Text>
        <View style={styles.typesContainer}>
          {pokemon.types.map((type, index) => (
            <View key={index} style={styles.typeTag}>
              <Text style={styles.typeText}>{type}</Text>
            </View>
          ))}
        </View>
        {pokemon.image ? (
          <Image source={{ uri: pokemon.image }} style={styles.pokemonImage} />
        ) : (
          <View style={styles.pokemonImagePlaceholder}>
            <Text style={styles.placeholderText}>?</Text>
          </View>
        )}
      </Animated.View>

      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        {pokemon.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Descripción</Text>
            <Text style={styles.description}>{pokemon.description}</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Características</Text>
          <View style={styles.characteristicsRow}>
            <View style={styles.characteristic}>
              <Text style={styles.characteristicLabel}>Altura</Text>
              <Text style={styles.characteristicValue}>{pokemon.height} m</Text>
            </View>
            <View style={styles.characteristic}>
              <Text style={styles.characteristicLabel}>Peso</Text>
              <Text style={styles.characteristicValue}>{pokemon.weight} kg</Text>
            </View>
          </View>
        </View>

        {pokemon.abilities.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Habilidades</Text>
            <View style={styles.abilitiesContainer}>
              {pokemon.abilities.map((ability, index) => (
                <View key={index} style={styles.abilityTag}>
                  <Text style={styles.abilityText}>
                    {ability.charAt(0).toUpperCase() + ability.slice(1).replace('-', ' ')}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estadísticas Base</Text>
          {pokemon.stats.map((stat, index) => (
            <View key={index} style={styles.statRow}>
              <Text style={styles.statName}>
                {stat.name.toUpperCase().replace('-', ' ')}
              </Text>
              <Text style={styles.statValue}>{stat.value}</Text>
              <View style={styles.statBarContainer}>
                <View
                  style={[
                    styles.statBar,
                    {
                      width: `${Math.min((stat.value / 255) * 100, 100)}%`,
                      backgroundColor: STAT_COLORS[stat.name] || '#AAA',
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        {pokemon.isCustom ? (
          <>
            {console.log('✅ RENDERING DELETE BUTTON - pokemon.isCustom is TRUE')}
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={handleEdit}
                activeOpacity={0.7}
              >
                <Text style={styles.actionButtonText}>✏️ Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={handleDelete}
                activeOpacity={0.7}
              >
                <Text style={styles.actionButtonText}>🗑️ Eliminar</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            {console.log('❌ DELETE BUTTON NOT RENDERED - pokemon.isCustom is FALSE')}
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.copyButton]}
                onPress={handleEdit}
              >
                <Text style={styles.actionButtonText}>📝 Crear Copia Editable</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </Animated.View>
    </ScrollView>

    {/* Delete Confirmation Modal - Outside ScrollView */}
    {showDeleteModal && (
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Eliminar Pokémon</Text>
          <Text style={styles.modalMessage}>
            ¿Estás seguro de eliminar a {pokemon?.name}?
          </Text>
          <View style={styles.modalButtonsContainer}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={cancelDelete}
              disabled={isDeleting}
            >
              <Text style={styles.modalButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.deleteConfirmButton]}
              onPress={confirmDelete}
              disabled={isDeleting}
            >
              <Text style={styles.modalButtonText}>
                {isDeleting ? 'Eliminando...' : 'Eliminar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 18,
    color: '#999',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    position: 'relative',
  },
  customBadge: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  customBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  pokemonId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 5,
  },
  pokemonName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  typesContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  typeTag: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    marginHorizontal: 5,
  },
  typeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  pokemonImage: {
    width: 200,
    height: 200,
  },
  pokemonImagePlaceholder: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 80,
    color: '#fff',
    fontWeight: 'bold',
    opacity: 0.6,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  characteristicsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  characteristic: {
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
    flex: 1,
    marginHorizontal: 5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  characteristicLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 5,
  },
  characteristicValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  abilitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  abilityTag: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 15,
    marginRight: 10,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  abilityText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  statName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    width: 110,
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    width: 40,
    textAlign: 'right',
  },
  statBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginLeft: 10,
    overflow: 'hidden',
  },
  statBar: {
    height: '100%',
    borderRadius: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  editButton: {
    backgroundColor: '#4CAF50',
  },
  deleteButton: {
    backgroundColor: '#DC0A2D',
  },
  copyButton: {
    backgroundColor: '#4CAF50',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '80%',
    maxWidth: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
    elevation: 6,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  modalMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
  },
  deleteConfirmButton: {
    backgroundColor: '#DC0A2D',
  },
  modalButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
});