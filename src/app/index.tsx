
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword, signOut, User
} from "firebase/auth";
import { useEffect, useState } from "react";
import {
  Alert, KeyboardAvoidingView, Platform,
  ScrollView,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View
} from "react-native";
import { auth } from "../firebase";
import { quizData, QuizQuestion } from "../questions";

type Level = "Easy" | "Medium" | "Hard";

type Progress = {
  totalScore: number;
  completedLevels: Level[];
  levelScores: Record<string, number>;
};

const emptyProgress: Progress = {
  totalScore: 0,
  completedLevels: [],
  levelScores: {},
};

export default function Index() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [screen, setScreen] = useState<"dashboard" | "quiz" | "results" | "profile">("dashboard");
  const [level, setLevel] = useState<Level>("Easy");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);

  // Monitor authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setChecking(false);

      if (currentUser) {
        try {
          const saved = await AsyncStorage.getItem(`techquiz_progress_${currentUser.uid}`);
          setProgress(saved ? JSON.parse(saved) : emptyProgress);
        } catch {
          setProgress(emptyProgress);
        }
      } else {
        setProgress(emptyProgress);
      }
    });

    return unsubscribe;
  }, []);

  // Save progress
  const saveProgress = async (updated: Progress) => {
    setProgress(updated);
    if (user) {
      await AsyncStorage.setItem(
        `techquiz_progress_${user.uid}`,
        JSON.stringify(updated)
      );
    }
  };

  // Authentication
  const authenticate = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing details", "Enter your email and password.");
      return;
    }

    if (!isLogin && password.length < 6) {
      Alert.alert("Password too short", "Use at least 6 characters.");
      return;
    }

    setBusy(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (error: any) {
      let message = "Authentication failed.";
      if (error.code === "auth/email-already-in-use") message = "Email already registered.";
      else if (error.code === "auth/invalid-email") message = "Invalid email address.";
      else if (error.code === "auth/invalid-credential") message = "Incorrect email or password.";
      else if (error.code === "auth/weak-password") message = "Password is too weak.";
      Alert.alert("Authentication error", message);
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setScreen("dashboard");
    await signOut(auth);
  };

  // Start a quiz
  const startQuiz = (selectedLevel: Level) => {
    setLevel(selectedLevel);
    setQuestionIndex(0);
    setSelected(null);
    setAnswered(false);
    setScore(0);
    setScreen("quiz");
  };

  const questions: QuizQuestion[] = quizData[level];
  const currentQuestion = questions[questionIndex];

  // Select an answer
  const chooseAnswer = async (option: string) => {
    if (answered) return;

    setSelected(option);
    setAnswered(true);

    if (option === currentQuestion.answer) {
      setScore((previous) => previous + 1);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  // Next question / finish level
  const nextQuestion = async () => {
    if (!answered) {
      Alert.alert("Select an answer", "Please select an option before continuing.");
      return;
    }

    if (questionIndex < questions.length - 1) {
      setQuestionIndex((previous) => previous + 1);
      setSelected(null);
      setAnswered(false);
    } else {
      const finalScore = score;
      const previousBest = progress.levelScores[level] ?? 0;
      const updated: Progress = {
        totalScore: progress.totalScore - previousBest + finalScore,
        completedLevels: progress.completedLevels.includes(level)
          ? progress.completedLevels
          : [...progress.completedLevels, level],
        levelScores: {
          ...progress.levelScores,
          [level]: finalScore,
        },
      };

      await saveProgress(updated);
      setScore(finalScore);
      setScreen("results");
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  // Loading
  if (checking) {
    return (
      <View style={styles.loading}>
        <Text style={styles.brand}>TECHQUIZ</Text>
        <Text style={styles.muted}>Loading...</Text>
      </View>
    );
  }

  // Login / Registration
  if (!user) {
    return (
      <KeyboardAvoidingView style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.authContent}>
          <View style={styles.logoArea}>
            <Text style={styles.brain}>🧠</Text>
            <Text style={styles.brand}>TECHQUIZ</Text>
            <Text style={styles.tagline}>LEARN. THINK. MASTER.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>{isLogin ? "Welcome back" : "Create account"}</Text>
            <Text style={styles.muted}>
              {isLogin ? "Sign in to continue your learning journey." : "Create your account and test your knowledge."}
            </Text>

            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <TextInput style={styles.input} value={email} onChangeText={setEmail}
              placeholder="Enter your email" placeholderTextColor="#748198"
              keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />

            <Text style={styles.label}>PASSWORD</Text>
            <TextInput style={styles.input} value={password} onChangeText={setPassword}
              placeholder="Enter your password" placeholderTextColor="#748198" secureTextEntry />

            <TouchableOpacity style={styles.primaryButton} onPress={authenticate} disabled={busy}>
              <Text style={styles.primaryText}>{busy ? "PLEASE WAIT..." : isLogin ? "LOG IN" : "CREATE ACCOUNT"}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.switch} onPress={() => {
              setIsLogin(!isLogin); setEmail(""); setPassword("");
            }}>
              <Text style={styles.switchText}>
                {isLogin ? "New to TechQuiz? Create an account" : "Already registered? Log in"}
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.footer}>YOUR KNOWLEDGE. YOUR PROGRESS. YOUR FUTURE.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // Dashboard
  if (screen === "dashboard") {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.dashboard}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brandSmall}>TECHQUIZ</Text>
          <Text style={styles.tagline}>LEARN. THINK. MASTER.</Text>
        </View>

        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => setScreen("profile")}
          >
            <Text style={styles.logoutText}>PROFILE</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutText}>LOG OUT</Text>
          </TouchableOpacity>
        </View>
      </View>
        <View style={styles.welcome}>
          <Text style={styles.muted}>WELCOME BACK 👋</Text>
          <Text style={styles.dashboardHeading}>Ready to challenge yourself?</Text>
          <Text style={styles.emailText}>{user.email}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{progress.totalScore}</Text>
            <Text style={styles.statLabel}>TOTAL SCORE</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{progress.completedLevels.length}/3</Text>
            <Text style={styles.statLabel}>LEVELS COMPLETED</Text>
          </View>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>Your Progress</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: `${(progress.completedLevels.length / 3) * 100}%` }]} />
          </View>
          <Text style={styles.muted}>{progress.completedLevels.length} of 3 levels completed</Text>
        </View>

        <Text style={styles.sectionTitle}>Choose your challenge</Text>
        <Text style={styles.muted}>Select a level to test your knowledge.</Text>

        {(["Easy", "Medium", "Hard"] as Level[]).map((item, index) => (
          <TouchableOpacity key={item} style={[styles.levelCard, {
            borderLeftColor: ["#42C98A", "#F5B942", "#F16B76"][index]
          }]} onPress={() => startQuiz(item)}>
            <Text style={styles.levelEmoji}>{["🌱", "⚡", "🔥"][index]}</Text>
            <View style={styles.levelInfo}>
              <Text style={styles.levelTitle}>{item}</Text>
              <Text style={styles.levelDescription}>
                {["Begin with the basics", "Challenge your understanding", "Master advanced concepts"][index]}
              </Text>
              <Text style={styles.levelMeta}>
                10 QUESTIONS {progress.levelScores[item] !== undefined ? ` • BEST SCORE: ${progress.levelScores[item]}/10` : ""}
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}
        <Text style={styles.footer}>YOUR KNOWLEDGE. YOUR PROGRESS. YOUR FUTURE.</Text>
      </ScrollView>
    );
  }

  // Profile screen
  if (screen === "profile") {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.dashboard}>
        <TouchableOpacity onPress={() => setScreen("dashboard")}>
          <Text style={styles.backText}>‹ Dashboard</Text>
        </TouchableOpacity>

        <Text style={styles.brandSmall}>YOUR PROFILE</Text>
        <Text style={styles.dashboardHeading}>Learning progress</Text>
        <Text style={styles.muted}>Your TechQuiz account and achievements.</Text>

        <View style={styles.profileCard}>
          <Text style={styles.profileAvatar}>👤</Text>
          <Text style={styles.profileTitle}>Quiz Learner</Text>
          <Text style={styles.emailText}>{user?.email}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{progress.totalScore}</Text>
            <Text style={styles.statLabel}>TOTAL SCORE</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{progress.completedLevels.length}/3</Text>
            <Text style={styles.statLabel}>LEVELS COMPLETED</Text>
          </View>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>Level results</Text>

          {(["Easy", "Medium", "Hard"] as Level[]).map((item) => (
            <View key={item} style={styles.profileLevelRow}>
              <Text style={styles.profileLevelName}>{item}</Text>
              <Text style={styles.profileLevelScore}>
                {progress.levelScores[item] !== undefined
                  ? `${progress.levelScores[item]}/10`
                  : "Not completed"}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>Quiz instructions</Text>
          <Text style={styles.explanationText}>
            Select a difficulty level and answer 10 multiple-choice questions.
            Each correct answer earns one point. You receive instant feedback
            and an explanation after selecting an answer. Your best score for
            each level is saved on this device.
          </Text>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>About TechQuiz</Text>
          <Text style={styles.explanationText}>
            TechQuiz is a learning application designed to test and improve
            knowledge of computing and technology through interactive quizzes
            across three difficulty levels.
          </Text>
          <Text style={styles.muted}>Version 1.0.0</Text>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={() => setScreen("dashboard")}>
          <Text style={styles.primaryText}>BACK TO DASHBOARD</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={logout}>
          <Text style={styles.secondaryText}>LOG OUT</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // Quiz screen
  if (screen === "quiz") {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.quizContent}>
        <TouchableOpacity onPress={() => Alert.alert("Exit quiz?", "Your current attempt will be lost.", [
          { text: "Continue quiz", style: "cancel" },
          { text: "Exit", onPress: () => setScreen("dashboard") }
        ])}>
          <Text style={styles.backText}>‹  Dashboard</Text>
        </TouchableOpacity>

        <Text style={styles.quizLevel}>{level.toUpperCase()} LEVEL</Text>
        <Text style={styles.questionCount}>QUESTION {questionIndex + 1} OF {questions.length}</Text>

        <View style={styles.progressTrack}>
          <View style={[styles.progressBar, { width: `${((questionIndex + 1) / questions.length) * 100}%` }]} />
        </View>

        <View style={styles.questionCard}>
          <Text style={styles.questionText}>{currentQuestion.question}</Text>
        </View>

        {currentQuestion.options.map((option, index) => {
          const isCorrect = option === currentQuestion.answer;
          const isChosen = option === selected;

          let optionStyle: any = styles.answerOption;
          if (answered && isCorrect) optionStyle = [styles.answerOption, styles.correctOption];
          else if (answered && isChosen && !isCorrect) optionStyle = [styles.answerOption, styles.wrongOption];
          else if (isChosen) optionStyle = [styles.answerOption, styles.selectedOption];

          return (
            <TouchableOpacity key={index} style={optionStyle}
              onPress={() => chooseAnswer(option)} disabled={answered}>
              <Text style={styles.answerLetter}>{String.fromCharCode(65 + index)}</Text>
              <Text style={styles.answerText}>{option}</Text>
              {answered && isCorrect && <Text style={styles.feedbackIcon}>✓</Text>}
              {answered && isChosen && !isCorrect && <Text style={styles.feedbackIcon}>✕</Text>}
            </TouchableOpacity>
          );
        })}

        {answered && (
          <View style={styles.explanationCard}>
            <Text style={styles.feedbackTitle}>
              {selected === currentQuestion.answer ? "✓ Correct!" : "✕ Incorrect"}
            </Text>
            <Text style={styles.explanationText}>{currentQuestion.explanation}</Text>
          </View>
        )}

        <View style={styles.quizBottom}>
          <Text style={styles.scoreText}>Score: {score}/{questionIndex + (answered ? 1 : 0)}</Text>
          <TouchableOpacity style={[styles.primaryButton, !answered && styles.disabledButton]}
            onPress={nextQuestion} disabled={!answered}>
            <Text style={styles.primaryText}>
              {questionIndex === questions.length - 1 ? "VIEW RESULTS" : "NEXT QUESTION  →"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Results screen
  return (
    <View style={[styles.container, styles.resultsContainer]}>
      <Text style={styles.brain}>🏆</Text>
      <Text style={styles.brand}>LEVEL COMPLETE</Text>
      <Text style={styles.tagline}>{level.toUpperCase()} CHALLENGE</Text>

      <View style={styles.resultCard}>
        <Text style={styles.muted}>YOUR SCORE</Text>
        <Text style={styles.resultScore}>{score}/10</Text>
        <Text style={styles.resultPercent}>{Math.round((score / 10) * 100)}% CORRECT</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressBar, { width: `${score * 10}%` }]} />
        </View>
        <Text style={styles.resultMessage}>
          {score >= 8 ? "Excellent work! You've mastered this level." :
           score >= 5 ? "Good effort! Keep practising to improve." :
           "Keep learning. Practice makes progress!"}
        </Text>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={() => setScreen("dashboard")}>
        <Text style={styles.primaryText}>RETURN TO DASHBOARD</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={() => startQuiz(level)}>
        <Text style={styles.secondaryText}>TRY AGAIN</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B1120" },
  loading: { flex: 1, backgroundColor: "#0B1120", justifyContent: "center", alignItems: "center" },
  authContent: { flexGrow: 1, justifyContent: "center", padding: 24 },
  logoArea: { alignItems: "center", marginBottom: 35 },
  brain: { fontSize: 58, marginBottom: 10 },
  brand: { color: "#FFFFFF", fontSize: 30, fontWeight: "900", letterSpacing: 4 },
  brandSmall: { color: "#FFFFFF", fontSize: 23, fontWeight: "900", letterSpacing: 3 },
  tagline: { color: "#4F8CFF", fontSize: 11, letterSpacing: 2, marginTop: 8 },
  card: { backgroundColor: "#172238", borderRadius: 20, padding: 24, borderWidth: 1, borderColor: "#273650" },
  heading: { color: "#FFFFFF", fontSize: 26, fontWeight: "800", marginBottom: 8 },
  muted: { color: "#8290A8", fontSize: 13, marginTop: 7 },
  label: { color: "#A8B8D0", fontSize: 11, fontWeight: "800", letterSpacing: 1.5, marginTop: 25, marginBottom: 9 },
  input: { backgroundColor: "#0B1120", borderWidth: 1, borderColor: "#2B3A55", borderRadius: 12, padding: 15, color: "#FFFFFF", fontSize: 15 },
  primaryButton: { backgroundColor: "#3478F6", borderRadius: 12, padding: 17, alignItems: "center", marginTop: 25 },
  primaryText: { color: "#FFFFFF", fontWeight: "900", letterSpacing: 1.5 },
  switch: { marginTop: 22, alignItems: "center" },
  switchText: { color: "#5B9BFF", fontSize: 13, fontWeight: "600", textAlign: "center" },
  dashboard: { padding: 22, paddingBottom: 45 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 25, marginBottom: 35 },
  logoutButton: { backgroundColor: "#1B2940", padding: 12, borderRadius: 10 },
  logoutText: { color: "#8EB6FF", fontSize: 11, fontWeight: "800" },
  welcome: { marginBottom: 25 },
  dashboardHeading: { color: "#FFFFFF", fontSize: 25, fontWeight: "800", marginTop: 10 },
  emailText: { color: "#7DA8FF", fontSize: 13, marginTop: 10 },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 18 },
  statCard: { flex: 1, backgroundColor: "#172238", borderRadius: 16, padding: 18, borderWidth: 1, borderColor: "#273650" },
  statNumber: { color: "#FFFFFF", fontSize: 30, fontWeight: "900" },
  statLabel: { color: "#8192AD", fontSize: 10, fontWeight: "800", letterSpacing: 1, marginTop: 8 },
  progressCard: { backgroundColor: "#172238", padding: 20, borderRadius: 16, borderWidth: 1, borderColor: "#273650", marginBottom: 30 },
  sectionTitle: { color: "#FFFFFF", fontSize: 19, fontWeight: "800", marginBottom: 10 },
  progressTrack: { height: 8, backgroundColor: "#26344C", borderRadius: 10, marginTop: 15, overflow: "hidden" },
  progressBar: { height: "100%", backgroundColor: "#3478F6", borderRadius: 10 },
  levelCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#172238", padding: 18, borderRadius: 16, borderWidth: 1, borderColor: "#273650", borderLeftWidth: 4, marginTop: 15 },
  levelEmoji: { fontSize: 25, marginRight: 15 },
  levelInfo: { flex: 1 },
  levelTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "800" },
  levelDescription: { color: "#91A0B9", fontSize: 12, marginTop: 5 },
  levelMeta: { color: "#5C94FF", fontSize: 10, fontWeight: "800", letterSpacing: 1, marginTop: 9 },
  arrow: { color: "#7186A8", fontSize: 28, marginLeft: 10 },
  footer: { color: "#56657D", fontSize: 9, letterSpacing: 1, textAlign: "center", marginTop: 35 },
  quizContent: { padding: 22, paddingBottom: 50 },
  backText: { color: "#6EA2FF", fontSize: 16, marginTop: 25, marginBottom: 25 },
  quizLevel: { color: "#4F8CFF", fontWeight: "900", letterSpacing: 2, marginBottom: 12 },
  questionCount: { color: "#94A3B8", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  questionCard: { backgroundColor: "#172238", padding: 22, borderRadius: 18, borderWidth: 1, borderColor: "#273650", marginTop: 25, marginBottom: 20 },
  questionText: { color: "#FFFFFF", fontSize: 22, fontWeight: "800", lineHeight: 32 },
  answerOption: { flexDirection: "row", alignItems: "center", backgroundColor: "#172238", borderWidth: 1, borderColor: "#2B3A55", borderRadius: 14, padding: 16, marginTop: 12 },
  selectedOption: { borderColor: "#3478F6", backgroundColor: "#1D3154" },
  correctOption: { borderColor: "#42C98A", backgroundColor: "#153A32" },
  wrongOption: { borderColor: "#F16B76", backgroundColor: "#3B202B" },
  answerLetter: { color: "#6EA2FF", fontWeight: "900", width: 30 },
  answerText: { color: "#FFFFFF", flex: 1, fontSize: 14 },
  feedbackIcon: { color: "#FFFFFF", fontSize: 18, fontWeight: "900" },
  explanationCard: { padding: 18, backgroundColor: "#152A3D", borderRadius: 14, marginTop: 20 },
  feedbackTitle: { color: "#66D6A5", fontSize: 16, fontWeight: "900", marginBottom: 8 },
  explanationText: { color: "#C0CEDF", fontSize: 13, lineHeight: 20 },
  quizBottom: { marginTop: 25 },
  scoreText: { color: "#A0B3CC", textAlign: "right", fontWeight: "700" },
  disabledButton: { opacity: 0.4 },
  resultsContainer: { justifyContent: "center", padding: 24 },
  resultCard: { backgroundColor: "#172238", borderWidth: 1, borderColor: "#273650", borderRadius: 20, padding: 25, marginTop: 35, marginBottom: 20, alignItems: "center" },
  resultScore: { color: "#FFFFFF", fontSize: 72, fontWeight: "900", marginTop: 10 },
  resultPercent: { color: "#4F8CFF", fontWeight: "900", letterSpacing: 2, marginTop: 10 },
  resultMessage: { color: "#C0CEDF", textAlign: "center", marginTop: 20, lineHeight: 22 },
  secondaryButton: { borderWidth: 1, borderColor: "#3478F6", borderRadius: 12, padding: 17, alignItems: "center", marginTop: 15 },
  secondaryText: { color: "#6EA2FF", fontWeight: "900", letterSpacing: 1.5 },

profileCard: {
  backgroundColor: "#172238",
  borderWidth: 1,
  borderColor: "#273650",
  borderRadius: 18,
  padding: 22,
  marginTop: 20,
  alignItems: "center",
},
profileAvatar: {
  fontSize: 48,
  marginBottom: 10,
},
profileTitle: {
  color: "#FFFFFF",
  fontSize: 20,
  fontWeight: "800",
  marginBottom: 8,
},
profileLevelRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingVertical: 14,
  borderBottomWidth: 1,
  borderBottomColor: "#273650",
},
profileLevelName: {
  color: "#FFFFFF",
  fontSize: 15,
  fontWeight: "700",
},
profileLevelScore: {
  color: "#6EA2FF",
  fontSize: 14,
  fontWeight: "800",
},
});
