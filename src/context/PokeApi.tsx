import axios from 'axios';

const API_BASE = 'https://pokeapi.co/api/v2';

export const getPokemonList = async (limit = 151, offset = 0) => {
  try {
    const response = await axios.get(`${API_BASE}/pokemon?limit=${limit}&offset=${offset}`);
    
    const pokemonDetails = await Promise.all(
      response.data.results.map(async (pokemon: any) => {
        const details = await axios.get(pokemon.url);
        return {
          id: details.data.id,
          name: details.data.name,
          image: details.data.sprites.other['official-artwork'].front_default,
          types: details.data.types.map((type: any) => type.type.name),
        };
      })
    );
    
    return pokemonDetails;
  } catch (error) {
    console.error('Error fetching Pokemon list:', error);
    throw error;
  }
};

export const getPokemonDetail = async (id: number) => {
  try {
    const response = await axios.get(`${API_BASE}/pokemon/${id}`);
    const species = await axios.get(`${API_BASE}/pokemon-species/${id}`);
    
    const description = species.data.flavor_text_entries.find(
      (entry: any) => entry.language.name === 'es'
    )?.flavor_text || species.data.flavor_text_entries[0]?.flavor_text;
    
    return {
      id: response.data.id,
      name: response.data.name,
      image: response.data.sprites.other['official-artwork'].front_default,
      types: response.data.types.map((type: any) => type.type.name),
      height: response.data.height / 10,
      weight: response.data.weight / 10,
      stats: response.data.stats.map((stat: any) => ({
        name: stat.stat.name,
        value: stat.base_stat,
      })),
      abilities: response.data.abilities.map((ability: any) => ability.ability.name),
      description: description?.replace(/\f|\n/g, ' '),
    };
  } catch (error) {
    console.error('Error fetching Pokemon detail:', error);
    throw error;
  }
};