// API URL - Cambia esto a tu IP local cuando pruebes en dispositivo
// Para emulador Android: http://10.0.2.2:3000
// Para emulador iOS: http://localhost:3000
// Para dispositivo físico: http://TU_IP_LOCAL:3000 (ej: http://192.168.1.100:3000)
const API_URL = 'http://localhost:3000/api';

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

// Obtener todos los Pokémon de un usuario
export const getPokemonByUser = async (userId: string): Promise<CustomPokemon[]> => {
  try {
    const response = await fetch(`${API_URL}/pokemon/user/${userId}`);
    if (!response.ok) {
      throw new Error('Error obteniendo Pokémon');
    }
    const data = await response.json();
    console.log('📥 getPokemonByUser response:', { userId, data, isArray: Array.isArray(data) });
    // Asegurar que siempre devolvemos un array
    return Array.isArray(data) ? data : (data.Data ? data.Data : []);
  } catch (error) {
    console.error('Error en getPokemonByUser:', error);
    throw error;
  }
};

// Obtener un Pokémon por ID
export const getPokemonByIdFromDB = async (id: string): Promise<CustomPokemon | null> => {
  try {
    console.log('🔗 Fetching Pokemon from API with ID:', id);
    const response = await fetch(`${API_URL}/pokemon/${id}`);
    console.log('📡 API Response status:', response.status);
    
    if (response.status === 404) {
      console.log('⚠️ Pokemon not found (404)');
      return null;
    }
    if (!response.ok) {
      console.log('❌ API returned non-ok status:', response.status);
      return null; // Retornar null en lugar de lanzar error
    }
    const data = await response.json();
    console.log('✅ Pokemon data received:', { id: data.id, name: data.name });
    return data;
  } catch (error) {
    console.error('Error en getPokemonById:', error);
    return null; // Retornar null en lugar de lanzar error
  }
};

// Crear un Pokémon
export const createPokemon = async (pokemonData: CustomPokemon): Promise<CustomPokemon> => {
  try {
    console.log('🌍 Sending Pokemon data to server:', { 
      id: pokemonData.id, 
      name: pokemonData.name, 
      userId: pokemonData.userId 
    });
    
    const response = await fetch(`${API_URL}/pokemon`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(pokemonData),
    });
    
    console.log('📬 Server response status:', response.status);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error creando Pokémon');
    }
    
    const data = await response.json();
    console.log('✅ Server response data received:', { id: data.id, name: data.name, userId: data.userId });
    return data;
  } catch (error) {
    console.error('Error en createPokemon:', error);
    throw error;
  }
};

// Actualizar un Pokémon
export const updatePokemon = async (id: string, pokemonData: Partial<CustomPokemon>): Promise<CustomPokemon> => {
  try {
    const response = await fetch(`${API_URL}/pokemon/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(pokemonData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error actualizando Pokémon');
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error en updatePokemon:', error);
    throw error;
  }
};

// Eliminar un Pokémon
export const deletePokemon = async (id: string): Promise<void> => {
  try {
    const response = await fetch(`${API_URL}/pokemon/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error eliminando Pokémon');
    }
  } catch (error) {
    console.error('Error en deletePokemon:', error);
    throw error;
  }
};

// Obtener todos los Pokémon (admin)
export const getAllPokemon = async (): Promise<CustomPokemon[]> => {
  try {
    const response = await fetch(`${API_URL}/pokemon`);
    if (!response.ok) {
      throw new Error('Error obteniendo todos los Pokémon');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error en getAllPokemon:', error);
    throw error;
  }
};