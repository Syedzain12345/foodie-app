import { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { CATEGORIES, RECIPES } from './data/recipes';

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80';

export default function App() {
  const [screen, setScreen] = useState('feed');
  const [prevScreen, setPrevScreen] = useState('feed');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [myRecipes, setMyRecipes] = useState([]);
  const [editingRecipe, setEditingRecipe] = useState(null);

  const [formName, setFormName] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formPrepTime, setFormPrepTime] = useState('');
  const [formServings, setFormServings] = useState('');
  const [formCalories, setFormCalories] = useState('');
  const [formDifficulty, setFormDifficulty] = useState('Easy');
  const [formIngredients, setFormIngredients] = useState('');
  const [formInstructions, setFormInstructions] = useState('');

  const allRecipes = [...RECIPES, ...myRecipes];

  const isFavorite = (id) => favorites.includes(id);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const openDetail = (recipe, from) => {
    setSelectedRecipe(recipe);
    setPrevScreen(from);
    setScreen('detail');
  };

  const goBack = () => setScreen(prevScreen);

  const clearForm = () => {
    setFormName('');
    setFormImage('');
    setFormPrepTime('');
    setFormServings('');
    setFormCalories('');
    setFormDifficulty('Easy');
    setFormIngredients('');
    setFormInstructions('');
  };

  const openAdd = () => {
    clearForm();
    setEditingRecipe(null);
    setPrevScreen('myFood');
    setScreen('add');
  };

  const openEdit = (recipe) => {
    setEditingRecipe(recipe);
    setFormName(recipe.name);
    setFormImage(recipe.image);
    setFormPrepTime(recipe.prepTime);
    setFormServings(String(recipe.servings));
    setFormCalories(String(recipe.calories));
    setFormDifficulty(recipe.difficulty);
    setFormIngredients(recipe.ingredients.join('\n'));
    setFormInstructions(recipe.instructions.join('\n'));
    setPrevScreen('myFood');
    setScreen('edit');
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled) {
      setFormImage(result.assets[0].uri);
    }
  };

  const saveRecipe = () => {
    if (!formName.trim()) {
      Alert.alert('Missing name', 'Please enter a recipe name.');
      return;
    }
    const recipe = {
      id: editingRecipe ? editingRecipe.id : 'my-' + Date.now(),
      name: formName.trim(),
      category: 'My Food',
      image: formImage.trim() || DEFAULT_IMAGE,
      prepTime: formPrepTime.trim() || '15 min',
      servings: parseInt(formServings, 10) || 2,
      calories: parseInt(formCalories, 10) || 300,
      difficulty: formDifficulty.trim() || 'Easy',
      ingredients: formIngredients.split('\n').map((s) => s.trim()).filter(Boolean),
      instructions: formInstructions.split('\n').map((s) => s.trim()).filter(Boolean),
    };
    if (editingRecipe) {
      setMyRecipes((prev) => prev.map((r) => (r.id === recipe.id ? recipe : r)));
    } else {
      setMyRecipes((prev) => [...prev, recipe]);
    }
    setEditingRecipe(null);
    setScreen('myFood');
  };

  const deleteRecipe = (id) => {
    setMyRecipes((prev) => prev.filter((r) => r.id !== id));
    setFavorites((prev) => prev.filter((f) => f !== id));
  };

  const filteredRecipes =
    selectedCategory === 'All'
      ? allRecipes
      : allRecipes.filter((r) => r.category === selectedCategory);

  const favoriteRecipes = allRecipes.filter((r) => favorites.includes(r.id));

  const barItems = ['All', ...CATEGORIES, 'Favorites', 'My Food'];

  const renderCategoryBar = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bar}
      contentContainerStyle={styles.barContent}
    >
      {barItems.map((cat) => {
        const active =
          (cat === 'Favorites' && screen === 'favorites') ||
          (cat === 'My Food' && screen === 'myFood') ||
          (screen === 'feed' && selectedCategory === cat);
        return (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, active && styles.chipActive]}
            onPress={() => {
              if (cat === 'Favorites') setScreen('favorites');
              else if (cat === 'My Food') setScreen('myFood');
              else {
                setSelectedCategory(cat);
                setScreen('feed');
              }
            }}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );

  const renderCard = (recipe, from) => (
    <View style={styles.card}>
      <TouchableOpacity onPress={() => openDetail(recipe, from)}>
        <Image source={{ uri: recipe.image }} style={styles.cardImage} />
      </TouchableOpacity>
      <View style={styles.cardBody}>
        <View style={styles.cardRow}>
          <TouchableOpacity style={{ flex: 1 }} onPress={() => openDetail(recipe, from)}>
            <Text style={styles.cardName}>{recipe.name}</Text>
            <Text style={styles.cardMeta}>
              {recipe.category} • {recipe.prepTime} • {recipe.difficulty}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => toggleFavorite(recipe.id)}>
            <Text style={styles.heart}>{isFavorite(recipe.id) ? '❤️' : '🤍'}</Text>
          </TouchableOpacity>
        </View>
        {from === 'myFood' && (
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.editBtn} onPress={() => openEdit(recipe)}>
              <Text style={styles.actionBtnText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteRecipe(recipe.id)}>
              <Text style={styles.actionBtnText}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );

  const renderHeader = (tagline) => (
    <View style={styles.header}>
      <Text style={styles.logo}>🍔 Foodie</Text>
      <Text style={styles.tagline}>{tagline}</Text>
    </View>
  );

  return (
    <View style={styles.root}>
      {screen === 'feed' && (
        <View style={styles.container}>
          {renderHeader('Discover, cook and save your favourite recipes')}
          {renderCategoryBar()}
          <FlatList
            data={filteredRecipes}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => renderCard(item, 'feed')}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.empty}>No recipes in this category yet.</Text>
            }
          />
        </View>
      )}

      {screen === 'favorites' && (
        <View style={styles.container}>
          {renderHeader('Your favourite recipes')}
          {renderCategoryBar()}
          <FlatList
            data={favoriteRecipes}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => renderCard(item, 'favorites')}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.empty}>
                No favourites yet. Tap the heart on a recipe to save it here.
              </Text>
            }
          />
        </View>
      )}

      {screen === 'myFood' && (
        <View style={styles.container}>
          {renderHeader('My Food — your own recipes')}
          {renderCategoryBar()}
          <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
            <Text style={styles.addBtnText}>➕ Add New Recipe</Text>
          </TouchableOpacity>
          <FlatList
            data={myRecipes}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => renderCard(item, 'myFood')}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.empty}>
                You have not added any recipes yet. Tap "Add New Recipe" to create one.
              </Text>
            }
          />
        </View>
      )}

      {screen === 'detail' && selectedRecipe && (
        <ScrollView style={styles.container}>
          <TouchableOpacity style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Image source={{ uri: selectedRecipe.image }} style={styles.detailImage} />
          <View style={styles.detailBody}>
            <View style={styles.cardRow}>
              <Text style={styles.detailName}>{selectedRecipe.name}</Text>
              <TouchableOpacity onPress={() => toggleFavorite(selectedRecipe.id)}>
                <Text style={styles.heart}>
                  {isFavorite(selectedRecipe.id) ? '❤️' : '🤍'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.detailMeta}>
              ⏱ {selectedRecipe.prepTime}    👥 {selectedRecipe.servings} servings    🔥{' '}
              {selectedRecipe.calories} kcal    📊 {selectedRecipe.difficulty}
            </Text>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            {selectedRecipe.ingredients.map((ing, i) => (
              <Text key={i} style={styles.listItem}>
                • {ing}
              </Text>
            ))}
            <Text style={styles.sectionTitle}>Instructions</Text>
            {selectedRecipe.instructions.map((step, i) => (
              <Text key={i} style={styles.listItem}>
                {i + 1}. {step}
              </Text>
            ))}
          </View>
        </ScrollView>
      )}

      {(screen === 'add' || screen === 'edit') && (
        <ScrollView style={styles.container}>
          <TouchableOpacity style={styles.backBtn} onPress={goBack}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.form}>
            <Text style={styles.formTitle}>
              {screen === 'add' ? 'Add New Recipe' : 'Edit Recipe'}
            </Text>

            <Text style={styles.label}>Recipe name</Text>
            <TextInput
              style={styles.input}
              value={formName}
              onChangeText={setFormName}
              placeholder="e.g. Tomato Pasta"
            />

            <Text style={styles.label}>Image</Text>
            <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
              <Text style={styles.uploadBtnText}>📷 Upload Image</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              value={formImage}
              onChangeText={setFormImage}
              placeholder="Or paste an image URL"
            />
            {formImage ? (
              <Image source={{ uri: formImage }} style={styles.preview} />
            ) : null}

            <Text style={styles.label}>Preparation time</Text>
            <TextInput
              style={styles.input}
              value={formPrepTime}
              onChangeText={setFormPrepTime}
              placeholder="e.g. 25 min"
            />

            <Text style={styles.label}>Number of servings</Text>
            <TextInput
              style={styles.input}
              value={formServings}
              onChangeText={setFormServings}
              placeholder="e.g. 4"
              keyboardType="numeric"
            />

            <Text style={styles.label}>Calories</Text>
            <TextInput
              style={styles.input}
              value={formCalories}
              onChangeText={setFormCalories}
              placeholder="e.g. 450"
              keyboardType="numeric"
            />

            <Text style={styles.label}>Difficulty</Text>
            <TextInput
              style={styles.input}
              value={formDifficulty}
              onChangeText={setFormDifficulty}
              placeholder="Easy / Medium / Hard"
            />

            <Text style={styles.label}>Ingredients (one per line)</Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              value={formIngredients}
              onChangeText={setFormIngredients}
              placeholder={'2 cups flour\n2 eggs'}
              multiline
            />

            <Text style={styles.label}>Step-by-step instructions (one step per line)</Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              value={formInstructions}
              onChangeText={setFormInstructions}
              placeholder={'Mix the ingredients\nCook for 10 minutes'}
              multiline
            />

            <TouchableOpacity style={styles.saveBtn} onPress={saveRecipe}>
              <Text style={styles.saveBtnText}>Save Recipe</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff7f0' },
  container: { flex: 1, backgroundColor: '#fff7f0' },
  header: { backgroundColor: '#ff6b35', paddingTop: 48, paddingBottom: 16, paddingHorizontal: 16 },
  logo: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  tagline: { color: '#ffe8dc', fontSize: 14, marginTop: 4 },
  bar: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  barContent: { paddingHorizontal: 12, paddingVertical: 10, alignItems: 'center' },
  chip: {
    backgroundColor: '#f1f1f1',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#ff6b35' },
  chipText: { fontSize: 14, color: '#333' },
  chipTextActive: { color: '#fff', fontWeight: 'bold' },
  list: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  cardImage: { width: '100%', height: 180 },
  cardBody: { padding: 12 },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  cardName: { fontSize: 18, fontWeight: 'bold', color: '#222' },
  cardMeta: { fontSize: 13, color: '#777', marginTop: 4 },
  heart: { fontSize: 24, paddingLeft: 12 },
  actionRow: { flexDirection: 'row', marginTop: 12 },
  editBtn: {
    backgroundColor: '#ff6b35',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginRight: 8,
  },
  deleteBtn: {
    backgroundColor: '#e03131',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  actionBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  backBtn: { paddingHorizontal: 16, paddingTop: 48, paddingBottom: 8 },
  backText: { fontSize: 16, fontWeight: 'bold', color: '#ff6b35' },
  detailImage: { width: '100%', height: 240 },
  detailBody: { padding: 16 },
  detailName: { fontSize: 24, fontWeight: 'bold', color: '#222', flex: 1 },
  detailMeta: { fontSize: 14, color: '#555', marginTop: 10, lineHeight: 22 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#222', marginTop: 20, marginBottom: 8 },
  listItem: { fontSize: 15, color: '#333', lineHeight: 24 },
  empty: { textAlign: 'center', color: '#888', fontSize: 15, marginTop: 40, paddingHorizontal: 24 },
  addBtn: {
    backgroundColor: '#ff6b35',
    borderRadius: 10,
    marginHorizontal: 16,
    marginTop: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  form: { padding: 16, paddingBottom: 40 },
  formTitle: { fontSize: 22, fontWeight: 'bold', color: '#222', marginBottom: 16 },
  label: { fontSize: 15, fontWeight: 'bold', color: '#333', marginTop: 12, marginBottom: 6 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  uploadBtn: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ff6b35',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 8,
  },
  uploadBtnText: { color: '#ff6b35', fontWeight: 'bold', fontSize: 15 },
  preview: { width: '100%', height: 180, borderRadius: 8, marginTop: 8 },
  saveBtn: {
    backgroundColor: '#ff6b35',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 17 },
});
