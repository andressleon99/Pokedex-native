const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Para imágenes base64

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pokedex';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Conectado a MongoDB'))
  .catch(err => console.error('❌ Error conectando a MongoDB:', err));

// Schemas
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

const Pokemon = mongoose.model('Pokemon', PokemonSchema);

// Routes

// Health check
app.get('/', (req, res) => {
  res.json({ message: '🎮 Pokédex API funcionando!' });
});

// Obtener todos los Pokémon de un usuario
app.get('/api/pokemon/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const pokemons = await Pokemon.find({ userId }).sort({ createdAt: -1 });
    res.json(pokemons);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error obteniendo Pokémon' });
  }
});

// Obtener un Pokémon por ID
app.get('/api/pokemon/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pokemon = await Pokemon.findOne({ id });
    if (!pokemon) {
      return res.status(404).json({ error: 'Pokémon no encontrado' });
    }
    res.json(pokemon);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error obteniendo Pokémon' });
  }
});

// Crear un Pokémon
app.post('/api/pokemon', async (req, res) => {
  try {
    const pokemonData = req.body;
    
    // Verificar si ya existe
    const exists = await Pokemon.findOne({ id: pokemonData.id });
    if (exists) {
      return res.status(400).json({ error: 'Ya existe un Pokémon con ese ID' });
    }
    
    const pokemon = new Pokemon(pokemonData);
    await pokemon.save();
    res.status(201).json(pokemon);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error creando Pokémon' });
  }
});

// Actualizar un Pokémon
app.put('/api/pokemon/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pokemonData = req.body;
    
    const pokemon = await Pokemon.findOneAndUpdate(
      { id },
      { ...pokemonData, updatedAt: new Date() },
      { new: true }
    );
    
    if (!pokemon) {
      return res.status(404).json({ error: 'Pokémon no encontrado' });
    }
    
    res.json(pokemon);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error actualizando Pokémon' });
  }
});

// Eliminar un Pokémon
app.delete('/api/pokemon/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pokemon = await Pokemon.findOneAndDelete({ id });
    
    if (!pokemon) {
      return res.status(404).json({ error: 'Pokémon no encontrado' });
    }
    
    res.json({ message: 'Pokémon eliminado correctamente' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error eliminando Pokémon' });
  }
});

// Obtener todos los Pokémon (para admin)
app.get('/api/pokemon', async (req, res) => {
  try {
    const pokemons = await Pokemon.find().sort({ createdAt: -1 });
    res.json(pokemons);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Error obteniendo Pokémon' });
  }
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});