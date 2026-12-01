import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from '../theme';
import { TaskItem, UserProfile, CoachDiagnosis, TabType } from '../types';
import { analyzeDailyPerformanceAndGiveSolutions } from '../services/gemini';

interface Props {
  user: UserProfile;
  tasks: TaskItem[];
  timeLeftHours: number;
  onNavigate: (tab: TabType) => void;
}

export default function TopCoachWidget({ user, tasks, timeLeftHours, onNavigate }: Props) {
  const [diagnosis, setDiagnosis] = useState<CoachDiagnosis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Run initial auto-analysis
  useEffect(() => {
    analyzeDailyPerformanceAndGiveSolutions(tasks, user.streak, timeLeftHours).then(setDiagnosis);
  }, [tasks.length, tasks.filter((t) => t.completed).length, timeLeftHours]);

  const handleDeepAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const res = await analyzeDailyPerformanceAndGiveSolutions(tasks, user.streak, timeLeftHours);
      setDiagnosis(res);
      setIsExpanded(true);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const completed = tasks.filter((t) => t.completed).length;
  const total = Math.max(tasks.length, 1);
  const pct = Math.round((completed / total) * 100);

  const getStatusColor = (status?: string) => {
    if (status === 'CRITICAL LOCKOUT RISK') return '#EF4444';
    if (status === 'BEHIND SCHEDULE') return '#F59E0B';
    return COLORS.accent;
  };

  const statusColor = getStatusColor(diagnosis?.status);

  return (
    <View style={[styles.widgetBox, { borderColor: `${statusColor}40` }]}>
      {/* Top Banner Row */}
      <View style={styles.topRow}>
        <View style={styles.coachBadge}>
          <View style={[styles.liveDot, { backgroundColor: statusColor }]} />
          <Text style={styles.coachTitle}>AI COACH VANCE</Text>
          <View style={[styles.statusPill, { backgroundColor: `${statusColor}20`, borderColor: statusColor }]}>
            <Text style={[styles.statusPillText, { color: statusColor }]}>
              {diagnosis?.status || 'TACTICAL ACTIVE'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.expandToggle}
          onPress={() => setIsExpanded(!isExpanded)}
        >
          <Text style={styles.expandToggleText}>{isExpanded ? 'COLLAPSE ▲' : 'EXPAND ▼'}</Text>
        </TouchableOpacity>
      </View>

      {/* Main Diagnosis Summary */}
      <Text style={styles.diagnosisText}>
        {diagnosis?.analysis ||
          `Current pace: ${completed}/${total} mandates (${pct}%). Cutoff deadline is 00:00.`}
      </Text>

      {/* Immediate Next Action Banner */}
      {diagnosis?.immediateAction && (
        <View style={styles.immediateBox}>
          <Text style={styles.immediateLabel}>NEXT MANDATE DIRECTIVE:</Text>
          <Text style={styles.immediateText}>⚡ {diagnosis.immediateAction}</Text>
        </View>
      )}

      {/* Expanded Solutions View */}
      {isExpanded && diagnosis?.solutions && (
        <View style={styles.solutionsContainer}>
          <Text style={styles.solutionsHeader}>TACTICAL SOLUTIONS TO BEAT THE CUTOFF:</Text>
          {diagnosis.solutions.map((sol, idx) => (
            <View key={idx} style={styles.solutionItem}>
              <View style={styles.solNumBadge}>
                <Text style={styles.solNumText}>{idx + 1}</Text>
              </View>
              <Text style={styles.solDesc}>{sol}</Text>
            </View>
          ))}

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.btnFocus}
              onPress={() => onNavigate('focus_mode')}
            >
              <Text style={styles.btnFocusText}>🔒 ACTIVATE FOCUS LOCKOUT</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnChat}
              onPress={() => onNavigate('coach')}
            >
              <Text style={styles.btnChatText}>💬 CHAT WITH COACH</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Footer Analyze & Solve Button */}
      <TouchableOpacity
        style={[styles.btnAnalyze, isAnalyzing && { opacity: 0.6 }]}
        onPress={handleDeepAnalyze}
        disabled={isAnalyzing}
      >
        {isAnalyzing ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <ActivityIndicator size="small" color={COLORS.primaryText} />
            <Text style={styles.btnAnalyzeText}>ANALYZING PERFORMANCE FRICTION...</Text>
          </View>
        ) : (
          <Text style={styles.btnAnalyzeText}>⚡ DEEP AI ANALYSIS & TACTICAL SOLUTIONS</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  widgetBox: {
    backgroundColor: '#151811',
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  coachBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  coachTitle: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  statusPill: {
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusPillText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  expandToggle: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  expandToggleText: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  diagnosisText: {
    color: '#E4E7D8',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
    fontWeight: '500',
  },
  immediateBox: {
    backgroundColor: 'rgba(229, 169, 60, 0.08)',
    borderLeftWidth: 3,
    borderColor: COLORS.accent,
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  immediateLabel: {
    color: COLORS.accent,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  immediateText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
  solutionsContainer: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.12)',
  },
  solutionsHeader: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
  },
  solutionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  solNumBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(229, 169, 60, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  solNumText: {
    color: COLORS.accent,
    fontSize: 10,
    fontWeight: '900',
  },
  solDesc: {
    flex: 1,
    color: '#F4F5F0',
    fontSize: 11,
    lineHeight: 16,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  btnFocus: {
    flex: 1,
    backgroundColor: 'rgba(229, 169, 60, 0.15)',
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  btnFocusText: {
    color: COLORS.accent,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  btnChat: {
    flex: 1,
    backgroundColor: '#1E2117',
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.2)',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  btnChatText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  btnAnalyze: {
    backgroundColor: COLORS.accent,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  btnAnalyzeText: {
    color: COLORS.primaryText,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
});
