

import { CustomPokemon } from '@/src/context/pokemonCrudService';
import { TYPE_COLORS } from '@/src/utils/colors';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface PokemonFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (pokemon: Omit<CustomPokemon, 'id' | 'createdAt' | 'updatedAt'>) => void;
  editingPokemon?: CustomPokemon | null;
}

const POKEMON_TYPES = Object.keys(TYPE_COLORS);

export default function PokemonFormModal({
  visible,
  onClose,
  onSave,
  editingPokemon,
}: PokemonFormModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [level, setLevel] = useState('1');
  const [hp, setHp] = useState('100');
  const [attack, setAttack] = useState('50');
  const [defense, setDefense] = useState('50');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  useEffect(() => {
    if (editingPokemon) {
      setName(editingPokemon.name);
      setDescription(editingPokemon.description);
      setImageUrl(editingPokemon.imageUrl);
      setLevel(editingPokemon.level.toString());
      setHp(editingPokemon.hp.toString());
      setAttack(editingPokemon.attack.toString());
      setDefense(editingPokemon.defense.toString());
      setSelectedTypes(editingPokemon.types);
    } else {
      resetForm();
    }
  }, [editingPokemon, visible]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setImageUrl('');
    setLevel('1');
    setHp('100');
    setAttack('50');
    setDefense('50');
    setSelectedTypes([]);
  };

  const toggleType = (type: string) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter(t => t !== type));
    } else {
      if (selectedTypes.length < 2) {
        setSelectedTypes([...selectedTypes, type]);
      } else {
        Alert.alert('Límite alcanzado', 'Un Pokémon puede tener máximo 2 tipos');
      }
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'El nombre es requerido');
      return;
    }

    if (selectedTypes.length === 0) {
      Alert.alert('Error', 'Selecciona al menos un tipo');
      return;
    }

    const pokemonData = {
      name: name.trim(),
      description: description.trim(),
      imageUrl: imageUrl.trim() || 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/0.png',
      level: parseInt(level) || 1,
      hp: parseInt(hp) || 100,
      attack: parseInt(attack) || 50,
      defense: parseInt(defense) || 50,
      types: selectedTypes,
    };

    onSave(pokemonData);
    resetForm();
    onClose();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingPokemon ? 'Editar Pokémon' : 'Nuevo Pokémon'}
            </Text>
            <TouchableOpacity onPress={handleClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nombre *</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Ej: Pikachu"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Descripción</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Descripción del Pokémon"
                placeholderTextColor="#999"
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>URL de Imagen</Text>
              <TextInput
                style={styles.input}
                value={imageUrl}
                onChangeText={setImageUrl}
                placeholder="https://ejemplo.com/imagen.png"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tipos * (máx. 2)</Text>
              <View style={styles.typesGrid}>
                {POKEMON_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeChip,
                      selectedTypes.includes(type) && {
                        backgroundColor: TYPE_COLORS[type],
                      },
                    ]}
                    onPress={() => toggleType(type)}
                  >
                    <Text
                      style={[
                        styles.typeChipText,
                        selectedTypes.includes(type) && styles.typeChipTextSelected,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.statsContainer}>
              <View style={styles.statRow}>
                <View style={styles.statInput}>
                  <Text style={styles.label}>Nivel</Text>
                  <TextInput
                    style={styles.input}
                    value={level}
                    onChangeText={setLevel}
                    keyboardType="numeric"
                    placeholder="1"
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.statInput}>
                  <Text style={styles.label}>HP</Text>
                  <TextInput
                    style={styles.input}
                    value={hp}
                    onChangeText={setHp}
                    keyboardType="numeric"
                    placeholder="100"
                    placeholderTextColor="#999"
                  />
                </View>
              </View>

              <View style={styles.statRow}>
                <View style={styles.statInput}>
                  <Text style={styles.label}>Ataque</Text>
                  <TextInput
                    style={styles.input}
                    value={attack}
                    onChangeText={setAttack}
                    keyboardType="numeric"
                    placeholder="50"
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.statInput}>
                  <Text style={styles.label}>Defensa</Text>
                  <TextInput
                    style={styles.input}
                    value={defense}
                    onChangeText={setDefense}
                    keyboardType="numeric"
                    placeholder="50"
                    placeholderTextColor="#999"
                  />
                </View>
              </View>
            </View>
          </ScrollView>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>
                {editingPokemon ? 'Actualizar' : 'Crear'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '90%',
    maxHeight: '85%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    fontSize: 28,
    color: '#999',
    fontWeight: 'bold',
  },
  formContainer: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  typesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  typeChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textTransform: 'capitalize',
  },
  typeChipTextSelected: {
    color: '#fff',
  },
  statsContainer: {
    marginTop: 10,
  },
  statRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 15,
  },
  statInput: {
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  cancelButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  saveButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#DC0A2D',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});