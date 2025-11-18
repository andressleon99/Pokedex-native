import { useAuth } from '@/src/context/authContext';
import { getPokemonList } from '@/src/context/PokeApi';
import { getTypeColor, TYPE_COLORS } from '@/src/utils/colors';
import * as pokemonApi from '@/src/services/pokemonApi';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface Pokemon {
  id: number;
  originalId?: string; // Guardar el ID original para Pokémon personalizados
  name: string;
  image: string;
  types: string[];
  isCustom?: boolean;
}

interface CustomPokemon {
  id: string;
  name: string;
  type: string;
  hp: number;
  attack: number;
  defense: number;
  description: string;
  userId: string;
  imageUrl?: string;
  height?: string;
  weight?: string;
  abilities?: string[];
  specialAttack?: number;
  specialDefense?: number;
  speed?: number;
}

const POKEMON_TYPES = Object.keys(TYPE_COLORS);

// Configurar 3 columnas fijas
const numColumns = 3;
const screenWidth = Dimensions.get('window').width;
const cardWidth = (screenWidth - 40) / numColumns; // 40 = padding total (10*2) + margen entre cartas

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [customPokemon, setCustomPokemon] = useState<Pokemon[]>([]);
  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([]);
  const [filteredPokemon, setFilteredPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const handleLogout = async () => {
    await logout();
    router.replace('/auth/login');
  };

  useEffect(() => {
    loadPokemon();
  }, []);

  // Recargar Pokémon personalizados cada vez que la pantalla recibe foco
  useFocusEffect(
    useCallback(() => {
      console.log('🎯 Screen focused, reloading custom pokemon');
      loadCustomPokemon();
    }, [user])
  );

  useEffect(() => {
    loadCustomPokemon();
  }, [user]);

  useEffect(() => {
    const combined = [...customPokemon, ...pokemon];
    setAllPokemon(combined);
  }, [pokemon, customPokemon]);

  useEffect(() => {
    applyFilters();
  }, [allPokemon, searchQuery, selectedType]);

  const loadCustomPokemon = async () => {
    if (!user?.name) return;
    
    try {
      console.log('📥 Loading custom pokemon from API for user:', user.name);
      // Traer los Pokémon creados desde el backend MongoDB
      const customPokemons = await pokemonApi.getPokemonByUser(user.name);
      console.log('📥 Custom pokemons received from API:', customPokemons.length);
      
      const converted: Pokemon[] = customPokemons.map((p: any) => {
        const numericId = parseInt(p.id) || Date.now();
        return {
          id: numericId,
          originalId: p.id, // Guardar el ID original para consultas al backend
          name: p.name,
          image: p.imageUrl || '', // Usar la imagen guardada
          types: [p.type],
          isCustom: true,
        };
      });
      
      console.log('✅ Custom pokemon converted and ready to display:', converted.length);
      setCustomPokemon(converted);
    } catch (error) {
      console.error('Error loading custom pokemon from API:', error);
    }
  };

  const loadPokemon = async (isLoadingMore = false) => {
    try {
      if (isLoadingMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      
      const newOffset = isLoadingMore ? offset : 0;
      const data = await getPokemonList(50, newOffset);
      
      if (data.length < 50) {
        setHasMore(false);
      }
      
      if (isLoadingMore) {
        setPokemon(prev => [...prev, ...data]);
        setOffset(newOffset + 50);
      } else {
        setPokemon(data);
        setOffset(50);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMorePokemon = () => {
    if (!loadingMore && hasMore && !searchQuery && !selectedType) {
      loadPokemon(true);
    }
  };

  const applyFilters = () => {
    let filtered = [...allPokemon];

    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.id.toString().includes(searchQuery)
      );
    }

    if (selectedType) {
      filtered = filtered.filter(p => p.types.includes(selectedType));
    }

    setFilteredPokemon(filtered);
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
  };

  const handleTypeFilter = (type: string) => {
    if (selectedType === type) {
      setSelectedType(null);
    } else {
      setSelectedType(type);
    }
  };

  const PokemonCard = ({ item, index }: { item: Pokemon; index: number }) => {
    const scaleAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          delay: index * 50,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          delay: index * 50,
          useNativeDriver: true,
        }),
      ]).start();
    }, []);

    const handlePress = () => {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 0.95,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Usar el ID original para Pokémon personalizados, si no usar el ID numérico
        const idToUse = item.originalId || item.id;
        console.log('🔗 Navigation:', { id: item.id, originalId: item.originalId, idToUse, isCustom: item.isCustom });
        router.push(`/pokemon/${idToUse}`);
      });
    };

    return (
      <Animated.View
        style={{
          transform: [{ scale: scaleAnim }],
          opacity: fadeAnim,
        }}
      >
        <TouchableOpacity
          style={[styles.card, { backgroundColor: getTypeColor(item.types[0]) }]}
          onPress={handlePress}
          activeOpacity={0.9}
        >
          <View style={styles.cardContent}>
            <Text style={styles.pokemonId}>
              {item.isCustom ? '⭐' : '#'}{item.id.toString().padStart(3, '0')}
            </Text>
            <Text style={styles.pokemonName}>
              {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
            </Text>
            <View style={styles.typesContainer}>
              {item.types.map((type, typeIndex) => (
                <View key={typeIndex} style={styles.typeTag}>
                  <Text style={styles.typeText}>{type}</Text>
                </View>
              ))}
            </View>
            {item.isCustom && (
              <View style={styles.customBadge}>
                <Text style={styles.customBadgeText}>PERSONALIZADO</Text>
              </View>
            )}
          </View>
          {item.image ? (
            <Image source={{ uri: item.image }} style={styles.pokemonImage} />
          ) : (
            <View style={[styles.pokemonImagePlaceholder, { backgroundColor: 'rgba(255,255,255,0.3)' }]}>
              <Text style={styles.placeholderText}>?</Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderPokemonCard = ({ item, index }: { item: Pokemon; index: number }) => (
    <PokemonCard item={item} index={index} />
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#DC0A2D" />
        <Text style={styles.loadingText}>Cargando Pokémon...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.topBarLeftButton}>
          <TouchableOpacity
            style={styles.reloadButton}
            onPress={loadCustomPokemon}
          >
            <Text style={styles.favButtonText}>🔄</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.titleContainer}>
          <Image 
            source={{ uri: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/other/official-artwork/25.png' }}
            style={styles.pokeballIcon}
          />
          <View style={styles.titleContent}>
            <Text style={styles.topBarTitle}>Pokédex</Text>
            {customPokemon.length > 0 && (
              <Text style={styles.customCountText}>
                {customPokemon.length} Pokémon personalizados
              </Text>
            )}
          </View>
        </View>
        
        <View style={styles.topBarButtons}>
          <TouchableOpacity
            style={styles.favButton}
            onPress={() => router.push('/my-pokemon')}
          >
            <Text style={styles.favButtonText}>⚡ Mis Pokémon</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.favButtonText}>🚪 Salir</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar Pokémon..."
          value={searchQuery}
          onChangeText={handleSearch}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {POKEMON_TYPES.map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterChip,
              {
                backgroundColor: selectedType === type ? getTypeColor(type) : '#F5F5F5',
              },
            ]}
            onPress={() => handleTypeFilter(type)}
          >
            <Text
              style={[
                styles.filterText,
                { color: selectedType === type ? '#fff' : '#666' },
              ]}
            >
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredPokemon}
        renderItem={renderPokemonCard}
        keyExtractor={(item) => item.id.toString()}
        numColumns={numColumns}
        key={numColumns}
        contentContainerStyle={styles.list}
        onEndReached={loadMorePokemon}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.loadingMore}>
              <ActivityIndicator size="small" color="#DC0A2D" />
              <Text style={styles.loadingMoreText}>Cargando más Pokémon...</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No se encontraron Pokémon</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  topBar: {
    backgroundColor: '#DC0A2D',
    paddingHorizontal: 10,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  topBarLeftButton: {
    flex: 0.15,
    alignItems: 'flex-start',
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  titleContent: {
    alignItems: 'center',
  },
  pokeballIcon: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  topBarTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  customCountText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 2,
    fontWeight: '500',
  },
  topBarButtons: {
    flex: 0.15,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-end',
  },
  reloadButton: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 36,
  },
  favButton: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutButton: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  favButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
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
  searchContainer: {
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  searchInput: {
    height: 40,
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    paddingHorizontal: 15,
    fontSize: 16,
  },
  filterContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    maxHeight: 60,
  },
  filterContent: {
    padding: 10,
    paddingHorizontal: 15,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  list: {
    padding: 10,
    justifyContent: 'space-between',
  },
  card: {
    width: cardWidth - 10,
    margin: 5,
    borderRadius: 15,
    padding: 15,
    minHeight: 120,
    position: 'relative',
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  cardContent: {
    flex: 1,
  },
  pokemonId: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 5,
  },
  pokemonName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  typesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  typeTag: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    marginRight: 5,
    marginBottom: 5,
  },
  typeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  pokemonImage: {
    width: 80,
    height: 80,
    position: 'absolute',
    right: 5,
    bottom: 5,
  },
  pokemonImagePlaceholder: {
    width: 80,
    height: 80,
    position: 'absolute',
    right: 5,
    bottom: 5,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 40,
  },
  placeholderText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    opacity: 0.6,
  },
  customBadge: {
    backgroundColor: 'rgba(255,255,255,0.4)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 5,
  },
  customBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  loadingMore: {
    padding: 20,
    alignItems: 'center',
  },
  loadingMoreText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});