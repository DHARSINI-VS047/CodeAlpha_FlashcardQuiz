
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type Flashcard = {
  id: string;
  question: string;
  answer: string;
};

const STORAGE_KEY = 'codealpha_flashcards';

const sampleCards: Flashcard[] = [
  {
    id: '1',
    question: 'What does ECE stand for?',
    answer: 'Electronics and Communication Engineering.',
  },
  {
    id: '2',
    question: 'What is a computer network?',
    answer: 'A group of connected devices that communicate and share resources.',
  },
  {
    id: '3',
    question: 'What is HTML?',
    answer: 'HTML stands for HyperText Markup Language. It structures web pages.',
  },
];

export default function FlashcardQuizScreen() {
  const [cards, setCards] = useState<Flashcard[]>(sampleCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function loadCards() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setCards(parsed);
          }
        }
      } catch {
        Alert.alert('Storage error', 'Could not load your saved flashcards.');
      } finally {
        setLoaded(true);
      }
    }

    loadCards();
  }, []);

  useEffect(() => {
    if (!loaded) return;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cards)).catch(() => {
      Alert.alert('Storage error', 'Could not save your flashcards.');
    });
  }, [cards, loaded]);

  const currentCard = cards[currentIndex];

  function openAddForm() {
    setEditingId(null);
    setQuestion('');
    setAnswer('');
    setFormVisible(true);
  }

  function openEditForm() {
    if (!currentCard) return;
    setEditingId(currentCard.id);
    setQuestion(currentCard.question);
    setAnswer(currentCard.answer);
    setFormVisible(true);
  }

  function saveCard() {
    if (!question.trim() || !answer.trim()) {
      Alert.alert('Missing details', 'Please enter both a question and an answer.');
      return;
    }

    if (editingId) {
      setCards(previous =>
        previous.map(card =>
          card.id === editingId
            ? { ...card, question: question.trim(), answer: answer.trim() }
            : card
        )
      );
    } else {
      const newCard: Flashcard = {
        id: Date.now().toString(),
        question: question.trim(),
        answer: answer.trim(),
      };

      setCards(previous => [...previous, newCard]);
      setCurrentIndex(cards.length);
    }

    setShowAnswer(false);
    setFormVisible(false);
    setQuestion('');
    setAnswer('');
    setEditingId(null);
  }

  function deleteCard() {
    if (!currentCard) return;

    Alert.alert(
      'Delete flashcard',
      'Are you sure you want to delete this flashcard?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updated = cards.filter(card => card.id !== currentCard.id);
            setCards(updated);
            setCurrentIndex(Math.max(0, Math.min(currentIndex, updated.length - 1)));
            setShowAnswer(false);
          },
        },
      ]
    );
  }

  function goNext() {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowAnswer(false);
    }
  }

  function goPrevious() {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowAnswer(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F6FC" />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>CODEALPHA • LEARN SMARTER</Text>
              <Text style={styles.title}>Flashcard Quiz</Text>
              <Text style={styles.subtitle}>Practice a little. Remember a lot.</Text>
            </View>

            <View style={styles.logoCircle}>
              <Text style={styles.logo}>✦</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{cards.length}</Text>
              <Text style={styles.statLabel}>TOTAL CARDS</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>
                {cards.length ? currentIndex + 1 : 0}
              </Text>
              <Text style={styles.statLabel}>CURRENT CARD</Text>
            </View>
          </View>

          {formVisible ? (
            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>
                {editingId ? 'Edit flashcard' : 'Create flashcard'}
              </Text>
              <Text style={styles.inputLabel}>QUESTION</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your question..."
                placeholderTextColor="#999BAD"
                value={question}
                onChangeText={setQuestion}
                multiline
              />
              <Text style={styles.inputLabel}>ANSWER</Text>
              <TextInput
                style={[styles.input, styles.answerInput]}
                placeholder="Enter the answer..."
                placeholderTextColor="#999BAD"
                value={answer}
                onChangeText={setAnswer}
                multiline
              />
              <TouchableOpacity style={styles.primaryButton} onPress={saveCard}>
                <Text style={styles.primaryButtonText}>Save Flashcard</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setFormVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : cards.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>📚</Text>
              <Text style={styles.sectionTitle}>No flashcards yet</Text>
              <Text style={styles.emptyText}>
                Create your first flashcard and start learning.
              </Text>
            </View>
          ) : (
            <View style={styles.flashcard}>
              <View style={styles.cardTop}>
                <Text style={styles.cardTag}>YOUR FLASHCARD</Text>
                <Text style={styles.cardCount}>
                  {currentIndex + 1} / {cards.length}
                </Text>
              </View>

              <View style={styles.cardBody}>
                <Text style={styles.questionLabel}>
                  {showAnswer ? 'ANSWER' : 'QUESTION'}
                </Text>
                <Text style={styles.cardText}>
                  {showAnswer ? currentCard.answer : currentCard.question}
                </Text>
                <Text style={styles.tapHint}>
                  {showAnswer
                    ? 'Great! Review it and continue.'
                    : 'Think about the answer before revealing it.'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.revealButton}
                onPress={() => setShowAnswer(!showAnswer)}
              >
                <Text style={styles.revealButtonText}>
                  {showAnswer ? 'Hide Answer' : 'Show Answer'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {!formVisible && (
            <>
              <View style={styles.navigation}>
                <TouchableOpacity
                  style={[
                    styles.navButton,
                    currentIndex === 0 && styles.disabledButton,
                  ]}
                  onPress={goPrevious}
                  disabled={currentIndex === 0 || cards.length === 0}
                >
                  <Text style={styles.navText}>← Previous</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.navButton,
                    styles.nextButton,
                    currentIndex >= cards.length - 1 && styles.disabledButton,
                  ]}
                  onPress={goNext}
                  disabled={currentIndex >= cards.length - 1 || cards.length === 0}
                >
                  <Text style={styles.nextText}>Next →</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.sectionTitle}>Manage flashcards</Text>
              <View style={styles.manageRow}>
                <TouchableOpacity style={styles.addButton} onPress={openAddForm}>
                  <Text style={styles.addButtonText}>＋ Add New</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={openEditForm}
                  disabled={!currentCard}
                >
                  <Text style={styles.editButtonText}>✎ Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={deleteCard}
                  disabled={!currentCard}
                >
                  <Text style={styles.deleteButtonText}>⌫ Delete</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          <Text style={styles.footer}>Made with focus. Built for learning.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F6FC',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 22,
    paddingTop: 28,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 26,
  },
  eyebrow: {
    color: '#6C63D9',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 9,
  },
  title: {
    color: '#20213A',
    fontSize: 29,
    fontWeight: '800',
  },
  subtitle: {
    color: '#85869A',
    fontSize: 13,
    marginTop: 6,
  },
  logoCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#E9E7FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    color: '#6C63D9',
    fontSize: 25,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 17,
  },
  statNumber: {
    color: '#282945',
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    color: '#9293A5',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 5,
  },
  flashcard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 23,
    padding: 21,
    minHeight: 295,
    justifyContent: 'space-between',
    shadowColor: '#29264F',
    shadowOpacity: 0.07,
    shadowRadius: 15,
    elevation: 3,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardTag: {
    color: '#6C63D9',
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 1,
  },
  cardCount: {
    color: '#9999AB',
    fontSize: 12,
    fontWeight: '600',
  },
  cardBody: {
    paddingVertical: 25,
  },
  questionLabel: {
    color: '#9293A5',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 17,
  },
  cardText: {
    color: '#252640',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 32,
  },
  tapHint: {
    color: '#9999AB',
    fontSize: 12,
    marginTop: 17,
  },
  revealButton: {
    backgroundColor: '#6C63D9',
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
  },
  revealButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  navigation: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
    marginBottom: 27,
  },
  navButton: {
    flex: 1,
    padding: 15,
    borderRadius: 13,
    backgroundColor: '#EAE9F8',
    alignItems: 'center',
  },
  nextButton: {
    backgroundColor: '#252640',
  },
  navText: {
    color: '#5F5AAB',
    fontWeight: '700',
  },
  nextText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.35,
  },
  sectionTitle: {
    color: '#292A45',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 15,
  },
  manageRow: {
    flexDirection: 'row',
    gap: 8,
  },
  addButton: {
    flex: 1.2,
    backgroundColor: '#6C63D9',
    padding: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  editButton: {
    flex: 1,
    backgroundColor: '#EAE9F8',
    padding: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#5F5AAB',
    fontSize: 12,
    fontWeight: '700',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FCEBEC',
    padding: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#D34E5A',
    fontSize: 12,
    fontWeight: '700',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },
  inputLabel: {
    color: '#74758C',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F5F6FC',
    borderRadius: 12,
    padding: 14,
    color: '#252640',
    fontSize: 14,
    minHeight: 55,
    textAlignVertical: 'top',
  },
  answerInput: {
    minHeight: 85,
  },
  primaryButton: {
    backgroundColor: '#6C63D9',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  cancelButton: {
    alignItems: 'center',
    padding: 13,
  },
  cancelText: {
    color: '#77788E',
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyIcon: {
    fontSize: 35,
    marginBottom: 15,
  },
  emptyText: {
    color: '#9293A5',
    fontSize: 13,
    textAlign: 'center',
  },
  footer: {
    color: '#A3A3B2',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 35,
  },
});
