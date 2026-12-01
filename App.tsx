import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { COLORS, THEME_PALETTES } from './src/theme';
import { TabType, UserProfile, StudySessionLog, QuizQuestion } from './src/types';
import { getUser, saveUser } from './src/services/storage';
import { initSupabase, syncSessionToCloud } from './src/services/backend';

// Screens
import DashboardScreen from './src/screens/DashboardScreen';
import SuggestorScreen from './src/screens/SuggestorScreen';
import TrainingHubScreen from './src/screens/TrainingHubScreen';
import AnalysisScreen from './src/screens/AnalysisScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Sub-Screens & Protocols
import StudyScreen from './src/screens/StudyScreen';
import PlaygroundScreen from './src/screens/PlaygroundScreen';
import FocusModeScreen from './src/screens/FocusModeScreen';
import PhysiqueScreen from './src/screens/PhysiqueScreen';
import TokenScreen from './src/screens/TokenScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import GoalBreakdownScreen from './src/screens/GoalBreakdownScreen';
import CoachScreen from './src/screens/CoachScreen';
import SundayResetScreen from './src/screens/SundayResetScreen';
import HabitTemplatesScreen from './src/screens/HabitTemplatesScreen';
import MonthlyWrappedScreen from './src/screens/MonthlyWrappedScreen';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [currentSession, setCurrentSession] = useState<StudySessionLog | null>(null);
  const [activeQuizQuestions, setActiveQuizQuestions] = useState<QuizQuestion[] | null>(null);

  useEffect(() => {
    getUser().then(setUser);
    initSupabase();
  }, []);

  const handleSessionComplete = (session: StudySessionLog, generatedQuestions?: QuizQuestion[]) => {
    setCurrentSession(session);
    if (generatedQuestions) {
      setActiveQuizQuestions(generatedQuestions);
    }
    if (user && !user.offlineMode) {
      syncSessionToCloud(session, user);
    }
  };

  const handleQuizComplete = async (score: number) => {
    if (!user) return;
    const earnedXp = score * 50 + 50;
    const updated = {
      ...user,
      xp: user.xp + earnedXp,
      streak: user.streak + 1,
    };
    setUser(updated);
    await saveUser(updated);
  };

  const handleTokenConsumed = async () => {
    if (!user) return;
    const updated = {
      ...user,
      emergencyTokens: Math.max(0, user.emergencyTokens - 1),
    };
    setUser(updated);
    await saveUser(updated);
  };

  const handleResetCompleted = async () => {
    if (!user) return;
    const updated: UserProfile = {
      ...user,
      penaltyMultiplier: 1.0,
      lastMissedDays: 0,
      xp: user.xp + 250,
    };
    setUser(updated);
    await saveUser(updated);
    setActiveTab('dashboard');
  };

  if (!user) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: COLORS.accent, fontWeight: '800' }}>LOADING GRIDLOCK PROTOCOL...</Text>
      </View>
    );
  }

  const activeTheme = THEME_PALETTES[user.theme || 'amber_gold'] || THEME_PALETTES.amber_gold;
  const isFocusScreen = activeTab === 'focus_mode';

  // Subscreen Back Button helper
  const isSubScreen = [
    'study',
    'playground',
    'physique',
    'token',
    'leaderboard',
    'goals',
    'coach',
    'sunday_reset',
    'templates',
    'monthly_wrapped',
  ].includes(activeTab);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Top Bar - Hidden during distraction-free Focus Mode */}
      {!isFocusScreen && (
        <View style={styles.topbar}>
          <TouchableOpacity
            style={styles.brandContainer}
            onPress={() => setActiveTab('dashboard')}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {/* Golden Hexagon Logo */}
              <View style={styles.hexLogo}>
                <Text style={styles.hexLogoText}>G</Text>
              </View>

              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.brandTitle}>GRIDLOCK</Text>
                  {user.offlineMode && (
                    <View style={styles.offlineBadge}>
                      <Text style={styles.offlineBadgeText}>OFFLINE</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.brandSub}>Plan. Focus. Grow. · [{user.groupCode}]</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Subscreen back button or user pill */}
          {isSubScreen ? (
            <TouchableOpacity
              style={styles.backPill}
              onPress={() => setActiveTab('dashboard')}
            >
              <Text style={styles.backPillText}>← BACK TO HQ</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.userBadge}>
              <Text style={styles.userName}>{user.name}</Text>
              <View style={[styles.rolePill, { borderColor: activeTheme.accent }]}>
                <Text style={[styles.userRank, { color: activeTheme.accent }]}>
                  {user.role.toUpperCase()}
                </Text>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Screen Body */}
      <View style={styles.screenContainer}>
        {/* Core Hub Screens */}
        {activeTab === 'dashboard' && (
          <DashboardScreen user={user} onNavigate={setActiveTab} />
        )}
        {activeTab === 'suggestor' && (
          <SuggestorScreen onNavigate={setActiveTab} />
        )}
        {activeTab === 'training' && (
          <TrainingHubScreen onNavigate={setActiveTab} />
        )}
        {activeTab === 'analysis' && (
          <AnalysisScreen user={user} onNavigate={setActiveTab} />
        )}
        {activeTab === 'settings' && (
          <SettingsScreen
            onBack={() => setActiveTab('dashboard')}
            onUserUpdated={(updated) => setUser(updated)}
          />
        )}

        {/* Detailed Protocol & Sub-Screens */}
        {activeTab === 'study' && (
          <StudyScreen
            onSessionComplete={handleSessionComplete}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'playground' && (
          <PlaygroundScreen
            currentSession={currentSession}
            customQuestions={activeQuizQuestions}
            onQuizComplete={handleQuizComplete}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'focus_mode' && (
          <FocusModeScreen onExit={() => setActiveTab('dashboard')} />
        )}
        {activeTab === 'physique' && <PhysiqueScreen />}
        {activeTab === 'token' && (
          <TokenScreen user={user} onTokenConsumed={handleTokenConsumed} />
        )}
        {activeTab === 'leaderboard' && <LeaderboardScreen user={user} />}
        {activeTab === 'goals' && (
          <GoalBreakdownScreen onNavigate={setActiveTab} />
        )}
        {activeTab === 'coach' && (
          <CoachScreen user={user} onNavigate={setActiveTab} />
        )}
        {activeTab === 'sunday_reset' && (
          <SundayResetScreen
            user={user}
            onNavigate={setActiveTab}
            onResetCompleted={handleResetCompleted}
          />
        )}
        {activeTab === 'templates' && (
          <HabitTemplatesScreen onNavigate={setActiveTab} />
        )}
        {activeTab === 'monthly_wrapped' && (
          <MonthlyWrappedScreen user={user} onNavigate={setActiveTab} />
        )}
      </View>

      {/* Luxury Obsidian x Amber Gold Bottom Navigation Bar */}
      {!isFocusScreen && (
        <View style={styles.navBar}>
          {/* 1. HQ Tab */}
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveTab('dashboard')}
          >
            <View
              style={[
                styles.iconWrap,
                activeTab === 'dashboard' && { backgroundColor: `${activeTheme.accent}25` },
              ]}
            >
              <Text
                style={[
                  styles.navIcon,
                  activeTab === 'dashboard' && { color: activeTheme.accent },
                ]}
              >
                ⚡
              </Text>
            </View>
            <Text
              style={[
                styles.navLabel,
                activeTab === 'dashboard' && { color: activeTheme.accent, fontWeight: '900' },
              ]}
            >
              HQ
            </Text>
          </TouchableOpacity>

          {/* 2. Suggestor Tab */}
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveTab('suggestor')}
          >
            <View
              style={[
                styles.iconWrap,
                activeTab === 'suggestor' && { backgroundColor: `${activeTheme.accent}25` },
              ]}
            >
              <Text
                style={[
                  styles.navIcon,
                  activeTab === 'suggestor' && { color: activeTheme.accent },
                ]}
              >
                🧭
              </Text>
            </View>
            <Text
              style={[
                styles.navLabel,
                activeTab === 'suggestor' && { color: activeTheme.accent, fontWeight: '900' },
              ]}
            >
              Suggest
            </Text>
          </TouchableOpacity>

          {/* 3. Training Hub Tab */}
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveTab('training')}
          >
            <View
              style={[
                styles.iconWrap,
                ['training', 'study', 'playground', 'focus_mode', 'sunday_reset', 'templates'].includes(
                  activeTab
                ) && { backgroundColor: `${activeTheme.accent}25` },
              ]}
            >
              <Text
                style={[
                  styles.navIcon,
                  ['training', 'study', 'playground', 'focus_mode', 'sunday_reset', 'templates'].includes(
                    activeTab
                  ) && { color: activeTheme.accent },
                ]}
              >
                ⏱️
              </Text>
            </View>
            <Text
              style={[
                styles.navLabel,
                ['training', 'study', 'playground', 'focus_mode', 'sunday_reset', 'templates'].includes(
                  activeTab
                ) && { color: activeTheme.accent, fontWeight: '900' },
              ]}
            >
              Train
            </Text>
          </TouchableOpacity>

          {/* 4. Analysis & Solutions Hub Tab */}
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveTab('analysis')}
          >
            <View
              style={[
                styles.iconWrap,
                ['analysis', 'physique', 'token', 'leaderboard', 'goals', 'monthly_wrapped'].includes(
                  activeTab
                ) && { backgroundColor: `${activeTheme.accent}25` },
              ]}
            >
              <Text
                style={[
                  styles.navIcon,
                  ['analysis', 'physique', 'token', 'leaderboard', 'goals', 'monthly_wrapped'].includes(
                    activeTab
                  ) && { color: activeTheme.accent },
                ]}
              >
                📊
              </Text>
            </View>
            <Text
              style={[
                styles.navLabel,
                ['analysis', 'physique', 'token', 'leaderboard', 'goals', 'monthly_wrapped'].includes(
                  activeTab
                ) && { color: activeTheme.accent, fontWeight: '900' },
              ]}
            >
              Analyze
            </Text>
          </TouchableOpacity>

          {/* 5. Settings Tab */}
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveTab('settings')}
          >
            <View
              style={[
                styles.iconWrap,
                activeTab === 'settings' && { backgroundColor: `${activeTheme.accent}25` },
              ]}
            >
              <Text
                style={[
                  styles.navIcon,
                  activeTab === 'settings' && { color: activeTheme.accent },
                ]}
              >
                ⚙️
              </Text>
            </View>
            <Text
              style={[
                styles.navLabel,
                activeTab === 'settings' && { color: activeTheme.accent, fontWeight: '900' },
              ]}
            >
              Config
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topbar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.15)',
    backgroundColor: COLORS.bgCardSolid,
  },
  brandContainer: {
    justifyContent: 'center',
  },
  hexLogo: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#1C1914',
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hexLogoText: {
    color: COLORS.accent,
    fontSize: 16,
    fontWeight: '900',
  },
  brandTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  offlineBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: '#EF4444',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  offlineBadgeText: {
    color: '#EF4444',
    fontSize: 8,
    fontWeight: '900',
  },
  brandSub: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 1,
  },
  userBadge: {
    alignItems: 'flex-end',
  },
  userName: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  rolePill: {
    backgroundColor: 'rgba(229, 169, 60, 0.15)',
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 2,
  },
  userRank: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  backPill: {
    backgroundColor: 'rgba(229, 169, 60, 0.15)',
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  backPillText: {
    color: COLORS.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  screenContainer: {
    flex: 1,
  },
  navBar: {
    flexDirection: 'row',
    backgroundColor: '#0F0E0C',
    borderTopWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.15)',
    paddingVertical: 8,
    paddingBottom: 14,
    paddingHorizontal: 6,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  navIcon: {
    fontSize: 15,
    color: COLORS.textMuted,
  },
  navLabel: {
    color: COLORS.textMuted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
