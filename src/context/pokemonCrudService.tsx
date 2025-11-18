// src/services/pokemonCrudService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CustomPokemon {
  id: string;
  name: string;
  types: string[];
  description: string;
  imageUrl: string;
  level: number;
  hp: number;
  attack: number;
  defense: number;
  createdAt: string;
  updatedAt: string;
}

// Generar ID único
const generateId = () => {
  return `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Crear nuevo Pokémon
export const createPokemon = async (pokemon: Omit<CustomPokemon, 'id' | 'createdAt' | 'updatedAt'>): Promise<CustomPokemon> => {
  try {
    const newPokemon: CustomPokemon = {
      ...pokemon,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Guardar en AsyncStorage
    await AsyncStorage.setItem(
      `pokemon:${newPokemon.id}`,
      JSON.stringify(newPokemon)
    );

    return newPokemon;
  } catch (error) {
    console.error('Error creating pokemon:', error);
    throw error;
  }
};

// Leer todos los Pokémon
export const getAllPokemon = async (): Promise<CustomPokemon[]> => {
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const pokemonKeys = allKeys.filter(key => key.startsWith('pokemon:'));
    
    if (pokemonKeys.length === 0) {
      return [];
    }

    const pokemonData = await AsyncStorage.multiGet(pokemonKeys);
    
    const allPokemon = pokemonData
      .map(([key, value]) => {
        if (value) {
          try {
            return JSON.parse(value) as CustomPokemon;
          } catch (error) {
            console.error(`Error parsing pokemon ${key}:`, error);
            return null;
          }
        }
        return null;
      })
      .filter((p): p is CustomPokemon => p !== null);

    return allPokemon;
  } catch (error) {
    console.error('Error getting all pokemon:', error);
    return [];
  }
};

// Leer un Pokémon por ID
export const getPokemonById = async (id: string): Promise<CustomPokemon | null> => {
  try {
    const value = await AsyncStorage.getItem(`pokemon:${id}`);
    
    if (!value) {
      return null;
    }

    return JSON.parse(value) as CustomPokemon;
  } catch (error) {
    console.error(`Error getting pokemon ${id}:`, error);
    return null;
  }
};

// Actualizar Pokémon
export const updatePokemon = async (id: string, updates: Partial<Omit<CustomPokemon, 'id' | 'createdAt'>>): Promise<CustomPokemon> => {
  try {
    const existing = await getPokemonById(id);
    
    if (!existing) {
      throw new Error('Pokémon no encontrado');
    }

    const updatedPokemon: CustomPokemon = {
      ...existing,
      ...updates,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(
      `pokemon:${id}`,
      JSON.stringify(updatedPokemon)
    );

    return updatedPokemon;
  } catch (error) {
    console.error('Error updating pokemon:', error);
    throw error;
  }
};

// Eliminar Pokémon
export const deletePokemon = async (id: string): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(`pokemon:${id}`);
    return true;
  } catch (error) {
    console.error('Error deleting pokemon:', error);
    return false;
  }
};

// Eliminar todos los Pokémon (útil para testing)
export const deleteAllPokemon = async (): Promise<boolean> => {
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const pokemonKeys = allKeys.filter(key => key.startsWith('pokemon:'));
    
    if (pokemonKeys.length === 0) {
      return true;
    }

    await AsyncStorage.multiRemove(pokemonKeys);
    return true;
  } catch (error) {
    console.error('Error deleting all pokemon:', error);
    return false;
  }
};