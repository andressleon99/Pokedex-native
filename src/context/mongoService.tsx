import mongoose from 'mongoose';

const MONGODB_URI = 'mongodb+srv://TU_USUARIO:TU_PASSWORD@cluster0.xxxxx.mongodb.net/pokedex?retryWrites=true&w=majority';

// Schema de Pokemon
const PokemonSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String, required: true },
  hp: { type: Number, default: 100 },
  attack: { type: Number, default: 50 },
  defense: { type: Number, default: 50 },
  specialAttack: { type: Number, default: 50 },
  specialDefense: { type: Number, default: 50 },
  speed: { type: Number, default: 50 },
  description: { type: String, default: '' },
  userId: { type: String, required: true },
  imageUrl: { type: String, default: '' },
  height: { type: String, default: '1.0' },
  weight: { type: String, default: '10.0' },
  abilities: { type: [String], default: [] },
  evolutions: [{
    id: String,
    name: String,
    level: String
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Modelo de Pokemon
const PokemonModel = mongoose.models.Pokemon || mongoose.model('Pokemon', PokemonSchema);

// Conectar a MongoDB
export const connectDB = async () => {
  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGODB_URI);
      console.log('✅ Conectado a MongoDB');
    }
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error);
    throw error;
  }
};

// CRUD Operations

// Crear Pokémon
export const createPokemon = async (pokemonData: any) => {
  try {
    await connectDB();
    const pokemon = new PokemonModel(pokemonData);
    await pokemon.save();
    return pokemon;
  } catch (error) {
    console.error('Error creando Pokémon:', error);
    throw error;
  }
};

// Obtener todos los Pokémon de un usuario
export const getPokemonByUser = async (userId: string) => {
  try {
    await connectDB();
    const pokemons = await PokemonModel.find({ userId }).sort({ createdAt: -1 });
    return pokemons;
  } catch (error) {
    console.error('Error obteniendo Pokémon:', error);
    throw error;
  }
};

// Obtener un Pokémon por ID
export const getPokemonById = async (id: string) => {
  try {
    await connectDB();
    const pokemon = await PokemonModel.findOne({ id });
    return pokemon;
  } catch (error) {
    console.error('Error obteniendo Pokémon:', error);
    throw error;
  }
};

// Actualizar Pokémon
export const updatePokemon = async (id: string, pokemonData: any) => {
  try {
    await connectDB();
    const pokemon = await PokemonModel.findOneAndUpdate(
      { id },
      { ...pokemonData, updatedAt: new Date() },
      { new: true }
    );
    return pokemon;
  } catch (error) {
    console.error('Error actualizando Pokémon:', error);
    throw error;
  }
};

// Eliminar Pokémon
export const deletePokemon = async (id: string) => {
  try {
    await connectDB();
    await PokemonModel.findOneAndDelete({ id });
    return true;
  } catch (error) {
    console.error('Error eliminando Pokémon:', error);
    throw error;
  }
};

// Obtener todos los Pokémon (para admin)
export const getAllPokemon = async () => {
  try {
    await connectDB();
    const pokemons = await PokemonModel.find().sort({ createdAt: -1 });
    return pokemons;
  } catch (error) {
    console.error('Error obteniendo todos los Pokémon:', error);
    throw error;
  }
};