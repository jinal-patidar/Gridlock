import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { COLORS } from '../theme';
import { TabType, UserProfile } from '../types';
import { getGeminiKey, getTasks, getUser } from '../services/storage';

interface Message {
  id: string;
  sender: 'user' | 'coach';
  text: string;
  timestamp: string;
}

interface Props {
  user: UserProfile;
  onNavigate: (tab: TabType) => void;
}

export default function CoachScreen({ user, onNavigate }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'coach',
      text: `Listen up, ${user.name}. You are on day ${user.streak} of your streak with ${user.xp} XP. Cutoff deadline is strict at 00:00. What's holding you back right now from finishing your quota?`,
      timestamp: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: inputText.trim(),
      timestamp: 'Now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsThinking(true);

    try {
      const apiKey = await getGeminiKey();
      const currentTasks = await getTasks();
      const pendingTasks = currentTasks.filter((t) => !t.completed).map((t) => t.title).join(', ');

      if (!apiKey) {
        // Fallback coach reply
        setTimeout(() => {
          setIsThinking(false);
          setMessages((prev) => [
            ...prev,
            {
              id: `c_${Date.now()}`,
              sender: 'coach',
              text: `No excuses. You still have pending mandates: [${pendingTasks || 'Physical Training & Revision'}]. Turn off notifications, enter Focus Mode, and execute. Action kills anxiety.`,
              timestamp: 'Now',
            },
          ]);
        }, 1200);
        return;
      }

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
      const prompt = `
You are the strict, ruthless, but scientifically brilliant AI Accountability Coach for "GRIDLOCK", an elite discipline system.
User: ${user.name}
Streak: ${user.streak} days
XP: ${user.xp}
Penalty Multiplier: ${user.penaltyMultiplier}x
Pending Mandates: ${pendingTasks}

The user just sent you this message:
"${userMsg.text}"

Give a sharp, punchy response (3-4 sentences max). No sugarcoating. Tell them the exact psychological mindset shift or physical action to take RIGHT NOW.
`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.6, maxOutputTokens: 250 },
        }),
      });

      const data = await response.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 
        "Stop negotiating with weakness. You made a commitment to your squad. Start your timer now.";

      setMessages((prev) => [
        ...prev,
        {
          id: `c_${Date.now()}`,
          sender: 'coach',
          text: reply,
          timestamp: 'Now',
        },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          id: `c_${Date.now()}`,
          sender: 'coach',
          text: 'Connection failed, but your obligations didn\'t. Get off chat and get to work.',
          timestamp: 'Now',
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.badgePill}>
          <Text style={styles.badgeText}>AI DISCIPLINE ENFORCER</Text>
        </View>
        <Text style={styles.title}>ACCOUNTABILITY COACH</Text>
        <Text style={styles.subtitle}>Direct, ruthless coaching powered by Gemini reasoning.</Text>
      </View>

      <ScrollView style={styles.chatArea} contentContainerStyle={{ paddingBottom: 20 }}>
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <View key={m.id} style={[styles.bubbleWrap, isUser ? styles.bubbleWrapUser : styles.bubbleWrapCoach]}>
              <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleCoach]}>
                <Text style={styles.bubbleSender}>{isUser ? 'YOU' : 'ENFORCER AI'}</Text>
                <Text style={[styles.bubbleText, isUser && { color: '#040711' }]}>{m.text}</Text>
              </View>
            </View>
          );
        })}
        {isThinking && (
          <View style={styles.thinkingBox}>
            <ActivityIndicator size="small" color={COLORS.accent} />
            <Text style={styles.thinkingText}>Coach is analyzing your discipline vectors...</Text>
          </View>
        )}
      </ScrollView>

      {/* Input bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Confess an urge, fatigue, or excuse..."
          placeholderTextColor={COLORS.textMuted}
          onSubmitEditing={handleSendMessage}
        />
        <TouchableOpacity style={styles.btnSend} onPress={handleSendMessage} disabled={isThinking}>
          <Text style={styles.btnSendText}>SEND</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { padding: 16, borderBottomWidth: 1, borderColor: 'rgba(229, 169, 60, 0.12)' },
  badgePill: { alignSelf: 'flex-start', backgroundColor: 'rgba(229, 169, 60, 0.15)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginBottom: 6 },
  badgeText: { color: COLORS.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  title: { color: '#fff', fontSize: 20, fontWeight: '900', letterSpacing: 0.8 },
  subtitle: { color: COLORS.secondary, fontSize: 12, marginTop: 2 },
  chatArea: { flex: 1, padding: 16 },
  bubbleWrap: { marginVertical: 6, flexDirection: 'row' },
  bubbleWrapUser: { justifyContent: 'flex-end' },
  bubbleWrapCoach: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '85%', padding: 14, borderRadius: 16 },
  bubbleCoach: { backgroundColor: COLORS.bgCard, borderWidth: 1, borderColor: 'rgba(229, 169, 60, 0.2)' },
  bubbleUser: { backgroundColor: COLORS.accent },
  bubbleSender: { fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 4, color: COLORS.secondary },
  bubbleText: { color: '#F4F5F0', fontSize: 13, lineHeight: 19, fontWeight: '500' },
  thinkingBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8 },
  thinkingText: { color: COLORS.textDim, fontSize: 11, fontStyle: 'italic' },
  inputBar: { flexDirection: 'row', padding: 12, borderTopWidth: 1, borderColor: 'rgba(229, 169, 60, 0.15)', backgroundColor: COLORS.bgCardSolid, gap: 10 },
  input: { flex: 1, backgroundColor: COLORS.bgInput, borderWidth: 1, borderColor: 'rgba(229, 169, 60, 0.2)', borderRadius: 12, paddingHorizontal: 14, color: '#fff', fontSize: 13 },
  btnSend: { backgroundColor: COLORS.accent, paddingHorizontal: 18, justifyContent: 'center', borderRadius: 12 },
  btnSendText: { color: COLORS.primaryText, fontSize: 12, fontWeight: '900', letterSpacing: 1 },
});
