import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { COLORS } from '../theme';
import { TabType, UserProfile } from '../types';

interface Props {
  user: UserProfile;
  onNavigate: (tab: TabType) => void;
}

export default function AnalysisScreen({ user, onNavigate }: Props) {
  const analysisModules = [
    {
      id: 'physique',
      tab: 'physique' as TabType,
      title: 'WEEKLY PHYSIQUE BIOMETRIC AUDIT',
      icon: '🏋️',
      badge: 'SPORTS SCIENCE AI',
      desc: 'Sunday dual-photo scan (front torso + legs) audited by Gemini for body composition, quad symmetry, and posture.',
      cta: 'LAUNCH PHYSIQUE AUDIT →',
    },
    {
      id: 'token',
      tab: 'token' as TabType,
      title: 'EMERGENCY TOKEN & OCR VERIFICATION',
      icon: '🛡️',
      badge: `${user.emergencyTokens}/1 TOKENS AVAILABLE`,
      desc: '1x monthly exemption quota with AI OCR document analysis for unavoidable emergencies and medical slips.',
      cta: 'AUDIT EXEMPTION TOKEN →',
    },
    {
      id: 'monthly_wrapped',
      tab: 'monthly_wrapped' as TabType,
      title: 'MONTHLY WRAPPED & ANNUAL ARCHIVE',
      icon: '📊',
      badge: 'OCTOBER ARCHIVE',
      desc: 'Visual statistical review of verified deep work hours, quiz retention accuracy, streaks, and Vanguard cohort classification.',
      cta: 'OPEN MONTHLY WRAPPED →',
    },
    {
      id: 'leaderboard',
      tab: 'leaderboard' as TabType,
      title: 'SQUAD STANDINGS & DISCIPLINE ROSTER',
      icon: '👑',
      badge: `GROUP ${user.groupCode}`,
      desc: 'Live group standings, top performer Monitor badges, and low-output penalty clauses (+25% tomorrow quota).',
      cta: 'VIEW SQUAD STANDINGS →',
    },
    {
      id: 'goals',
      tab: 'goals' as TabType,
      title: 'AI GOAL BREAKDOWN ENGINE',
      icon: '🎯',
      badge: 'DECOMPOSITION AI',
      desc: 'Decompose massive multi-month academic and fitness milestones into daily atomic tasks with progress gauges.',
      cta: 'DECOMPOSE MILESTONES →',
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.badgePill}>
          <Text style={styles.badgeText}>TACTICAL DIAGNOSTICS</Text>
        </View>
        <Text style={styles.title}>ANALYSIS & SOLUTIONS HUB</Text>
        <Text style={styles.subtitle}>
          All high-level performance evaluations, AI audits, biometric analyses, and cohort standings in one place.
        </Text>
      </View>

      {/* Grid of Analysis Modules */}
      {analysisModules.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={styles.card}
          onPress={() => onNavigate(item.tab)}
          activeOpacity={0.8}
        >
          <View style={styles.cardTop}>
            <View style={styles.iconCircle}>
              <Text style={{ fontSize: 24 }}>{item.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.badgeRow}>
                <View style={styles.itemBadge}>
                  <Text style={styles.itemBadgeText}>{item.badge}</Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>{item.title}</Text>
            </View>
          </View>

          <Text style={styles.cardDesc}>{item.desc}</Text>

          <View style={styles.cardFooter}>
            <Text style={styles.cardCta}>{item.cta}</Text>
            <View style={styles.arrowCircle}>
              <Text style={styles.arrowText}>↗</Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 16, paddingBottom: 60 },
  header: { marginBottom: 16 },
  badgePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(229, 169, 60, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
  },
  badgeText: { color: COLORS.accent, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  title: { color: COLORS.text, fontSize: 20, fontWeight: '900', letterSpacing: 0.8 },
  subtitle: { color: COLORS.secondary, fontSize: 12, marginTop: 4, lineHeight: 16 },
  card: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.18)',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#191814',
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeRow: { flexDirection: 'row', marginBottom: 3 },
  itemBadge: {
    backgroundColor: 'rgba(229, 169, 60, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  itemBadgeText: { color: COLORS.accent, fontSize: 8, fontWeight: '900', letterSpacing: 0.8 },
  cardTitle: { color: '#fff', fontSize: 13, fontWeight: '900', letterSpacing: 0.6 },
  cardDesc: { color: COLORS.textDim, fontSize: 11, lineHeight: 16, marginBottom: 14 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.1)',
  },
  cardCta: { color: COLORS.accent, fontSize: 11, fontWeight: '900', letterSpacing: 0.8 },
  arrowCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(229, 169, 60, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: { color: COLORS.accent, fontSize: 14, fontWeight: '900' },
});
