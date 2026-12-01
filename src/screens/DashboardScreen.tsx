import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { COLORS } from '../theme';
import { UserProfile, TabType, TaskItem } from '../types';
import { getTasks, saveTasks } from '../services/storage';
import TopCoachWidget from '../components/TopCoachWidget';
import ProofSubmissionModal from '../components/ProofSubmissionModal';
import QuickAddModal from '../components/QuickAddModal';

interface Props {
  user: UserProfile;
  onNavigate: (tab: TabType) => void;
}

export default function DashboardScreen({ user, onNavigate }: Props) {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [filterTab, setFilterTab] = useState<'all' | 'completed' | 'pending'>('all');
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [activeProofTask, setActiveProofTask] = useState<TaskItem | null>(null);
  const [proofModalVisible, setProofModalVisible] = useState(false);
  const [quickAddVisible, setQuickAddVisible] = useState(false);

  useEffect(() => {
    getTasks().then(setTasks);

    const updateCountdown = () => {
      const now = new Date();
      const midnight = new Date();
      midnight.setHours(23, 59, 59, 999);
      const diff = Math.max(0, midnight.getTime() - now.getTime());

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({ hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const format2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const hoursFraction = timeLeft.hours + timeLeft.minutes / 60;

  const handleOpenProofModal = (task: TaskItem) => {
    setActiveProofTask(task);
    setProofModalVisible(true);
  };

  const handleProofConfirmed = async (updatedTask: TaskItem) => {
    const updatedList = tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t));
    setTasks(updatedList);
    await saveTasks(updatedList);
  };

  const handleTaskCreated = async (newTask: TaskItem) => {
    const updated = [newTask, ...tasks];
    setTasks(updated);
    await saveTasks(updated);
  };

  // Filtered task lists
  const completedTasks = tasks.filter((t) => t.completed);
  const pendingTasks = tasks.filter((t) => !t.completed);

  const displayedTasks =
    filterTab === 'all'
      ? tasks
      : filterTab === 'completed'
      ? completedTasks
      : pendingTasks;

  const completedPct = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  return (
    <View style={styles.root}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Top Assistant Coach Vance Widget (Deep Analysis & Tactical Solutions) */}
        <TopCoachWidget
          user={user}
          tasks={tasks}
          timeLeftHours={hoursFraction}
          onNavigate={onNavigate}
        />

        {/* Daily Progress Gauge & Cutoff Card */}
        <View style={styles.progressCard}>
          <View style={styles.progressTopRow}>
            <View>
              <Text style={styles.greetingTitle}>Good morning, {user.name}.</Text>
              <Text style={styles.greetingSub}>Stay focused. Zero unverified quotas.</Text>
            </View>

            <View style={styles.cutoffPill}>
              <View style={styles.liveDot} />
              <Text style={styles.cutoffPillText}>
                LOCKOUT: {format2(timeLeft.hours)}:{format2(timeLeft.minutes)}:{format2(timeLeft.seconds)}
              </Text>
            </View>
          </View>

          {/* Progress Circular Simulation & Metrics Row */}
          <View style={styles.metricsRow}>
            {/* Circular Gauge */}
            <View style={styles.circleGauge}>
              <Text style={styles.gaugePct}>{completedPct}%</Text>
              <Text style={styles.gaugeSub}>PROGRESS</Text>
            </View>

            {/* Quick Stat Blocks */}
            <View style={styles.statsCol}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>COMPLETED VS NOT</Text>
                <Text style={styles.statVal}>
                  {completedTasks.length} <Text style={{ color: COLORS.accent }}>DONE</Text> / {pendingTasks.length} PENDING
                </Text>
              </View>

              <View style={styles.statBoxSmallRow}>
                <View style={styles.miniStatBox}>
                  <Text style={styles.miniStatLabel}>STREAK</Text>
                  <Text style={styles.miniStatVal}>🔥 {user.streak}D</Text>
                </View>

                <View style={styles.miniStatBox}>
                  <Text style={styles.miniStatLabel}>MULTIPLIER</Text>
                  <Text style={[styles.miniStatVal, { color: COLORS.accent }]}>
                    {user.penaltyMultiplier.toFixed(1)}x
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* What He Did vs What Not - Segmented Filter Controls */}
        <View style={styles.filterSection}>
          <View style={styles.filterTabsRow}>
            <TouchableOpacity
              style={[styles.filterTab, filterTab === 'all' && styles.filterTabActive]}
              onPress={() => setFilterTab('all')}
            >
              <Text style={[styles.filterTabText, filterTab === 'all' && styles.filterTabTextActive]}>
                ALL ({tasks.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterTab, filterTab === 'completed' && styles.filterTabActive]}
              onPress={() => setFilterTab('completed')}
            >
              <Text style={[styles.filterTabText, filterTab === 'completed' && styles.filterTabTextActive]}>
                ✓ WHAT I DID ({completedTasks.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterTab, filterTab === 'pending' && styles.filterTabActive]}
              onPress={() => setFilterTab('pending')}
            >
              <Text style={[styles.filterTabText, filterTab === 'pending' && styles.filterTabTextActive]}>
                ⚠️ WHAT NOT ({pendingTasks.length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section Header with Add Task */}
        <View style={styles.tasksHeaderRow}>
          <View>
            <Text style={styles.tasksSectionTitle}>DAILY DISCIPLINE TO-DO</Text>
            <Text style={styles.tasksSectionSub}>
              Proof required for every completed task · AI audited
            </Text>
          </View>
          <TouchableOpacity style={styles.btnAddHeader} onPress={() => setQuickAddVisible(true)}>
            <Text style={styles.btnAddHeaderText}>+ ADD TASK</Text>
          </TouchableOpacity>
        </View>

        {/* Tasks List: What Did vs What Not */}
        <View style={styles.taskList}>
          {displayedTasks.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={styles.emptyTitle}>NO TASKS IN THIS FILTER</Text>
              <Text style={styles.emptySub}>Tap "+ ADD TASK" to log your daily quota mandate.</Text>
            </View>
          ) : (
            displayedTasks.map((task) => {
              return (
                <View
                  key={task.id}
                  style={[
                    styles.taskCard,
                    task.completed ? styles.taskCardCompleted : styles.taskCardPending,
                  ]}
                >
                  {/* Task Top Row */}
                  <View style={styles.taskCardHeader}>
                    <View style={styles.taskTitleRow}>
                      <View
                        style={[
                          styles.checkIndicator,
                          task.completed && styles.checkIndicatorCompleted,
                        ]}
                      >
                        <Text
                          style={[
                            styles.checkIndicatorText,
                            task.completed && styles.checkIndicatorTextCompleted,
                          ]}
                        >
                          {task.completed ? '✓' : '○'}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.taskTitleText,
                            task.completed && styles.taskTitleTextCompleted,
                          ]}
                        >
                          {task.title}
                        </Text>
                        <View style={styles.taskBadgesRow}>
                          <View style={styles.categoryBadge}>
                            <Text style={styles.categoryBadgeText}>{task.category.toUpperCase()}</Text>
                          </View>
                          <Text style={styles.taskMetaText}>⏱ {task.estimatedMinutes}m</Text>
                          {task.priority === 'High' && (
                            <View style={styles.priorityHighBadge}>
                              <Text style={styles.priorityHighText}>HIGH PRIORITY</Text>
                            </View>
                          )}
                          {task.calendarSynced && (
                            <Text style={styles.syncedText}>📅 Synced</Text>
                          )}
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* PROOF SECTION: Displayed For Completed Tasks */}
                  {task.completed ? (
                    <View style={styles.proofVerifiedBox}>
                      <View style={styles.proofVerifiedHeader}>
                        <View style={styles.verifiedTag}>
                          <Text style={styles.verifiedTagText}>✓ AI PROOF VERIFIED</Text>
                        </View>
                        {task.proofConfidenceScore && (
                          <Text style={styles.confidenceScoreText}>
                            {task.proofConfidenceScore}% Confidence
                          </Text>
                        )}
                      </View>

                      {task.proofAiAnalysis && (
                        <Text style={styles.proofAnalysisText}>
                          🤖 {task.proofAiAnalysis}
                        </Text>
                      )}

                      {task.proofImageUri && (
                        <View style={styles.proofThumbRow}>
                          <Image
                            source={{ uri: task.proofImageUri }}
                            style={styles.proofThumb}
                          />
                          <TouchableOpacity
                            style={styles.btnViewProof}
                            onPress={() => handleOpenProofModal(task)}
                          >
                            <Text style={styles.btnViewProofText}>INSPECT PROOF ↗</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  ) : (
                    /* ACTION BUTTON: Submit Proof to Complete */
                    <View style={styles.proofPendingBox}>
                      <View style={styles.proofPendingHeader}>
                        <Text style={styles.proofRequiredNotice}>
                          ⚠️ PROOF MANDATORY BEFORE LOCKOUT
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={styles.btnSubmitProof}
                        onPress={() => handleOpenProofModal(task)}
                      >
                        <Text style={styles.btnSubmitProofText}>
                          📸 SUBMIT PROOF & COMPLETE TASK →
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Floating Action Button for Quick Add */}
      <TouchableOpacity
        style={styles.fabBtn}
        onPress={() => setQuickAddVisible(true)}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      {/* Proof Submission & Verification Modal */}
      <ProofSubmissionModal
        task={activeProofTask}
        visible={proofModalVisible}
        onClose={() => setProofModalVisible(false)}
        onProofConfirmed={handleProofConfirmed}
      />

      {/* Quick Add Modal */}
      <QuickAddModal
        visible={quickAddVisible}
        onClose={() => setQuickAddVisible(false)}
        onTaskCreated={handleTaskCreated}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 90,
  },
  progressCard: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.2)',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
  },
  progressTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  greetingTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  greetingSub: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 2,
  },
  cutoffPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(229, 169, 60, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
  cutoffPillText: {
    color: COLORS.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  circleGauge: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 5,
    borderColor: COLORS.accent,
    borderTopColor: 'rgba(229, 169, 60, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#191814',
  },
  gaugePct: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
  },
  gaugeSub: {
    color: COLORS.secondary,
    fontSize: 7,
    fontWeight: '800',
    letterSpacing: 1,
  },
  statsCol: {
    flex: 1,
    gap: 8,
  },
  statBox: {
    backgroundColor: '#171612',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.1)',
  },
  statLabel: {
    color: COLORS.secondary,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  statVal: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '900',
    marginTop: 2,
  },
  statBoxSmallRow: {
    flexDirection: 'row',
    gap: 8,
  },
  miniStatBox: {
    flex: 1,
    backgroundColor: '#171612',
    borderRadius: 8,
    padding: 6,
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.1)',
  },
  miniStatLabel: {
    color: COLORS.textMuted,
    fontSize: 7,
    fontWeight: '800',
  },
  miniStatVal: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
    marginTop: 1,
  },
  filterSection: {
    marginBottom: 14,
  },
  filterTabsRow: {
    flexDirection: 'row',
    backgroundColor: '#141310',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.15)',
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  filterTabActive: {
    backgroundColor: COLORS.accent,
  },
  filterTabText: {
    color: COLORS.textDim,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  filterTabTextActive: {
    color: COLORS.primaryText,
    fontWeight: '900',
  },
  tasksHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tasksSectionTitle: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  tasksSectionSub: {
    color: COLORS.secondary,
    fontSize: 9,
    marginTop: 2,
  },
  btnAddHeader: {
    backgroundColor: 'rgba(229, 169, 60, 0.15)',
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  btnAddHeaderText: {
    color: COLORS.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  taskList: {
    gap: 12,
  },
  emptyCard: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.15)',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  emptySub: {
    color: COLORS.textDim,
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  taskCard: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  taskCardCompleted: {
    borderColor: 'rgba(229, 169, 60, 0.3)',
    backgroundColor: '#161511',
  },
  taskCardPending: {
    borderColor: 'rgba(229, 169, 60, 0.15)',
  },
  taskCardHeader: {
    marginBottom: 10,
  },
  taskTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkIndicator: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(229, 169, 60, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  checkIndicatorCompleted: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  checkIndicatorText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '900',
  },
  checkIndicatorTextCompleted: {
    color: COLORS.primaryText,
  },
  taskTitleText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
  },
  taskTitleTextCompleted: {
    textDecorationLine: 'none',
    color: '#F4F5F0',
  },
  taskBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  categoryBadge: {
    backgroundColor: '#1D1C16',
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryBadgeText: {
    color: COLORS.accent,
    fontSize: 8,
    fontWeight: '900',
  },
  taskMetaText: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '700',
  },
  priorityHighBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  priorityHighText: {
    color: '#F87171',
    fontSize: 8,
    fontWeight: '900',
  },
  syncedText: {
    color: '#60A5FA',
    fontSize: 9,
    fontWeight: '700',
  },
  proofVerifiedBox: {
    backgroundColor: '#13120E',
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.25)',
    borderRadius: 12,
    padding: 10,
    marginTop: 4,
  },
  proofVerifiedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  verifiedTag: {
    backgroundColor: 'rgba(229, 169, 60, 0.18)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedTagText: {
    color: COLORS.accent,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  confidenceScoreText: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: '800',
  },
  proofAnalysisText: {
    color: '#E4DFD5',
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 8,
  },
  proofThumbRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  proofThumb: {
    width: 60,
    height: 40,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.3)',
  },
  btnViewProof: {
    backgroundColor: '#1E1D17',
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  btnViewProofText: {
    color: COLORS.accent,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  proofPendingBox: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.08)',
  },
  proofPendingHeader: {
    marginBottom: 6,
  },
  proofRequiredNotice: {
    color: '#F59E0B',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  btnSubmitProof: {
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  btnSubmitProofText: {
    color: COLORS.primaryText,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  fabBtn: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  fabIcon: {
    fontSize: 32,
    color: COLORS.primaryText,
    fontWeight: '900',
    lineHeight: 34,
  },
});
