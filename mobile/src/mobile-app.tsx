import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  completeSession,
  createSession,
  fetchHistory,
  fetchSessionRecord,
  fetchStats,
  sendSessionMessage,
} from "./api/client";
import { SectionCard } from "./components/SectionCard";
import { theme } from "./theme";
import type {
  DashboardStat,
  PracticeSession,
  SessionRecord,
  SessionSummary,
  TabKey,
} from "./types";
import {
  buildDashboardStats,
  formatDuration,
  formatSessionDate,
  mapSummaryForDisplay,
  translateTopicLabel,
} from "./utils";

const tabs: Array<{ key: TabKey; label: string; icon: string }> = [
  { key: "home", label: "首页", icon: "主" },
  { key: "practice", label: "练习", icon: "练" },
  { key: "feedback", label: "反馈", icon: "评" },
  { key: "flashcards", label: "卡片", icon: "卡" },
  { key: "history", label: "历史", icon: "史" },
];

const topicHints = [
  { label: "日常安排", value: "daily life" },
  { label: "工作表达", value: "work and career" },
  { label: "学习目标", value: "learning and goals" },
  { label: "旅行表达", value: "travel" },
];

export function MobileApp() {
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [selectedTopic, setSelectedTopic] = useState(topicHints[0]);
  const [draftInput, setDraftInput] = useState("");
  const [stats, setStats] = useState<DashboardStat[]>([]);
  const [history, setHistory] = useState<SessionSummary[]>([]);
  const [activeSession, setActiveSession] = useState<PracticeSession | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<SessionRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void bootstrap();
  }, []);

  async function bootstrap() {
    setLoading(true);
    setError("");

    try {
      const [snapshot, historyItems] = await Promise.all([fetchStats(), fetchHistory()]);
      setStats(buildDashboardStats(snapshot));
      setHistory(historyItems);

      if (historyItems[0]) {
        const record = await fetchSessionRecord(historyItems[0].id);
        setSelectedRecord(record);
      }

      const session = await createSession(selectedTopic.value);
      setActiveSession(session);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "加载移动端数据失败。");
    } finally {
      setLoading(false);
    }
  }

  async function restartSession(topicValue = selectedTopic.value) {
    setSubmitting(true);
    setError("");

    try {
      const session = await createSession(topicValue);
      setActiveSession(session);
      setDraftInput("");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "创建练习失败。");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSend() {
    if (!activeSession?.sessionId || !draftInput.trim() || submitting) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const session = await sendSessionMessage(activeSession.sessionId, draftInput.trim());
      setActiveSession(session);
      setDraftInput("");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "发送失败。");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleComplete() {
    if (!activeSession?.sessionId || submitting) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const record = await completeSession(activeSession.sessionId);
      setSelectedRecord(record);
      const historyItems = await fetchHistory();
      setHistory(historyItems);
      await restartSession(selectedTopic.value);
      setActiveTab("feedback");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "生成反馈失败。");
      setSubmitting(false);
    }
  }

  async function openReview(summary: SessionSummary, tab: TabKey) {
    setSubmitting(true);
    setError("");

    try {
      const record = await fetchSessionRecord(summary.id);
      setSelectedRecord(record);
      setActiveTab(tab);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "加载记录失败。");
    } finally {
      setSubmitting(false);
    }
  }

  const latestSummary = history[0];
  const latestSummaryView = latestSummary ? mapSummaryForDisplay(latestSummary) : null;
  const currentRecord = selectedRecord;

  const titleMap: Record<TabKey, string> = {
    home: "真正的移动端 MVP",
    practice: "今天练一轮 10 分钟口语",
    feedback: "看清你这次哪里做得好",
    flashcards: "把有价值的表达留下来",
    history: "最近练习都在这里",
  };

  const descriptionMap: Record<TabKey, string> = {
    home: "这个版本已经是 Expo / React Native 结构，不再是网页里的假手机。",
    practice: "移动端直接走真实 API，开始练习、对话、结束生成反馈都能连起来。",
    feedback: "保留最关键的复盘信息，不做复杂教学系统。",
    flashcards: "优先保留明天还能继续说出来的短语。",
    history: "按时间回看你的练习、反馈和复习卡片。",
  };

  const eyebrowMap: Record<TabKey, string> = {
    home: "英语口语教练",
    practice: "练习",
    feedback: "反馈",
    flashcards: "卡片",
    history: "历史",
  };

  const visibleTranscript = useMemo(() => activeSession?.transcript ?? [], [activeSession]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>{eyebrowMap[activeTab]}</Text>
          <Text style={styles.title}>{titleMap[activeTab]}</Text>
          <Text style={styles.description}>{descriptionMap[activeTab]}</Text>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color={theme.colors.brand} />
              <Text style={styles.metaText}>正在连接移动端所需数据...</Text>
            </View>
          ) : null}

          {!loading && activeTab === "home" ? (
            <>
              <SectionCard title="马上开始" subtitle="打开就练，不要让路径太长。">
                <Text style={styles.heroTitle}>今天先说一小段，再慢慢说得更自然。</Text>
                <Text style={styles.heroCopy}>
                  当前移动端已经连到真实 API，先把开始练习、追问、反馈、卡片、历史五个环节跑通。
                </Text>
                <View style={styles.buttonRow}>
                  <Pressable style={styles.primaryButton} onPress={() => setActiveTab("practice")}>
                    <Text style={styles.primaryButtonText}>开始练习</Text>
                  </Pressable>
                  <Pressable style={styles.secondaryButton} onPress={() => setActiveTab("history")}>
                    <Text style={styles.secondaryButtonText}>查看历史</Text>
                  </Pressable>
                </View>
              </SectionCard>

              <View style={styles.statGrid}>
                {stats.map((stat) => (
                  <View key={stat.label} style={styles.statCard}>
                    <Text style={styles.statLabel}>{stat.label}</Text>
                    <Text style={styles.statValue}>{stat.value}</Text>
                  </View>
                ))}
              </View>

              <SectionCard title="最近一次练习" subtitle="从这里直接跳回反馈或卡片。">
                {latestSummaryView ? (
                  <>
                    <Text style={styles.pill}>{latestSummaryView.topicLabel}</Text>
                    <Text style={styles.sessionTakeaway}>{latestSummaryView.takeaway}</Text>
                    <Text style={styles.metaText}>
                      {latestSummaryView.dateLabel} · {latestSummaryView.durationLabel}
                    </Text>
                    <View style={styles.buttonRow}>
                      <Pressable
                        style={styles.secondaryButton}
                        onPress={() => void openReview(latestSummary, "feedback")}
                      >
                        <Text style={styles.secondaryButtonText}>查看反馈</Text>
                      </Pressable>
                      <Pressable
                        style={styles.secondaryButton}
                        onPress={() => void openReview(latestSummary, "flashcards")}
                      >
                        <Text style={styles.secondaryButtonText}>查看卡片</Text>
                      </Pressable>
                    </View>
                  </>
                ) : (
                  <Text style={styles.metaText}>还没有练习记录，先开始一轮练习。</Text>
                )}
              </SectionCard>
            </>
          ) : null}

          {!loading && activeTab === "practice" ? (
            <>
              <SectionCard title="选择场景" subtitle="先选一个你今天更想练的表达方向。">
                <View style={styles.topicRow}>
                  {topicHints.map((hint) => {
                    const active = hint.value === selectedTopic.value;
                    return (
                      <Pressable
                        key={hint.value}
                        onPress={() => {
                          setSelectedTopic(hint);
                          void restartSession(hint.value);
                        }}
                        style={[styles.topicChip, active && styles.topicChipActive]}
                      >
                        <Text style={[styles.topicChipText, active && styles.topicChipTextActive]}>
                          {hint.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </SectionCard>

              <SectionCard title="对话练习" subtitle="英文对话保留英文，界面说明全部中文。">
                <View style={styles.chatList}>
                  {visibleTranscript.map((message) => (
                    <View
                      key={message.id}
                      style={[
                        styles.chatBubble,
                        message.role === "coach" ? styles.coachBubble : styles.learnerBubble,
                      ]}
                    >
                      <Text style={styles.chatRole}>{message.role === "coach" ? "教练" : "你"}</Text>
                      <Text style={styles.chatText}>{message.text}</Text>
                    </View>
                  ))}
                </View>

                <TextInput
                  multiline
                  placeholder="直接输入你想练的英文内容，例如：I want to explain a project I worked on."
                  placeholderTextColor={theme.colors.textSoft}
                  style={styles.input}
                  value={draftInput}
                  onChangeText={setDraftInput}
                />

                <View style={styles.buttonRow}>
                  <Pressable
                    style={[styles.primaryButton, submitting && styles.buttonDisabled]}
                    onPress={() => void handleSend()}
                  >
                    <Text style={styles.primaryButtonText}>
                      {submitting ? "发送中..." : "发送回答"}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[styles.secondaryButton, submitting && styles.buttonDisabled]}
                    onPress={() => void handleComplete()}
                  >
                    <Text style={styles.secondaryButtonText}>
                      {submitting ? "生成中..." : "结束并看反馈"}
                    </Text>
                  </Pressable>
                </View>
              </SectionCard>
            </>
          ) : null}

          {!loading && activeTab === "feedback" ? (
            currentRecord ? (
              <>
                <SectionCard
                  title="整体自信度"
                  subtitle={translateTopicLabel(currentRecord.topic)}
                >
                  <View style={styles.scoreBadge}>
                    <Text style={styles.scoreText}>{currentRecord.feedback.overallScore}</Text>
                  </View>
                </SectionCard>

                <SectionCard title="你说得好的地方">
                  {currentRecord.feedback.strengths.map((item) => (
                    <Text key={item} style={styles.listText}>
                      {item}
                    </Text>
                  ))}
                </SectionCard>

                <SectionCard title="可以继续优化的地方">
                  {currentRecord.feedback.improvements.map((item) => (
                    <Text key={item} style={styles.listText}>
                      {item}
                    </Text>
                  ))}
                </SectionCard>

                <SectionCard title="更自然的表达">
                  <Text style={styles.callout}>{currentRecord.feedback.naturalRewrite}</Text>
                </SectionCard>

                <SectionCard title="建议记住的一句话">
                  <Text style={styles.callout}>{currentRecord.feedback.sentenceToRemember}</Text>
                  <View style={styles.buttonRow}>
                    <Pressable
                      style={styles.primaryButton}
                      onPress={() => setActiveTab("flashcards")}
                    >
                      <Text style={styles.primaryButtonText}>去看卡片</Text>
                    </Pressable>
                  </View>
                </SectionCard>
              </>
            ) : (
              <SectionCard title="还没有反馈">
                <Text style={styles.metaText}>先完成一轮练习，再回来查看反馈。</Text>
              </SectionCard>
            )
          ) : null}

          {!loading && activeTab === "flashcards" ? (
            currentRecord ? (
              <SectionCard title="复习卡片" subtitle="短语、例句、使用提示。">
                <View style={styles.flashcardList}>
                  {currentRecord.flashcards.map((card) => (
                    <View key={card.id} style={styles.flashcard}>
                      <Text style={styles.flashcardFront}>{card.front}</Text>
                      <Text style={styles.flashcardBack}>{card.back}</Text>
                      <Text style={styles.metaText}>{card.example}</Text>
                      <Text style={styles.tipText}>{card.tip}</Text>
                    </View>
                  ))}
                </View>
              </SectionCard>
            ) : (
              <SectionCard title="还没有卡片">
                <Text style={styles.metaText}>先完成一轮练习，再回来查看卡片。</Text>
              </SectionCard>
            )
          ) : null}

          {!loading && activeTab === "history" ? (
            <SectionCard title="练习历史" subtitle="最近的练习、时长和自信度都在这里。">
              <View style={styles.historyList}>
                {history.map((session) => {
                  const summary = mapSummaryForDisplay(session);
                  return (
                    <View key={session.id} style={styles.historyItem}>
                      <View style={styles.historyMain}>
                        <Text style={styles.pill}>{summary.topicLabel}</Text>
                        <Text style={styles.sessionTakeaway}>{summary.takeaway}</Text>
                        <Text style={styles.metaText}>
                          {summary.dateLabel} · {summary.durationLabel}
                        </Text>
                      </View>
                      <View style={styles.historySide}>
                        <Text style={styles.historyScore}>{summary.confidenceScore || "--"}</Text>
                        <Text style={styles.metaText}>自信度</Text>
                      </View>
                      <View style={styles.buttonRow}>
                        <Pressable
                          style={styles.secondaryButton}
                          onPress={() => void openReview(session, "feedback")}
                        >
                          <Text style={styles.secondaryButtonText}>反馈</Text>
                        </Pressable>
                        <Pressable
                          style={styles.secondaryButton}
                          onPress={() => void openReview(session, "flashcards")}
                        >
                          <Text style={styles.secondaryButtonText}>卡片</Text>
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            </SectionCard>
          ) : null}
        </ScrollView>

        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                style={[styles.tabItem, active && styles.tabItemActive]}
                onPress={() => setActiveTab(tab.key)}
              >
                <View style={[styles.tabIcon, active && styles.tabIconActive]}>
                  <Text style={[styles.tabIconText, active && styles.tabIconTextActive]}>
                    {tab.icon}
                  </Text>
                </View>
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  screen: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    gap: 8,
  },
  eyebrow: {
    color: theme.colors.brandStrong,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
  },
  title: {
    color: theme.colors.text,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
  },
  description: {
    color: theme.colors.textSoft,
    fontSize: 15,
    lineHeight: 22,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 112,
    gap: 14,
  },
  loadingWrap: {
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 30,
  },
  errorBanner: {
    backgroundColor: "#FFF1F1",
    borderRadius: theme.radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F2B8B5",
  },
  errorText: {
    color: "#9D1F18",
    fontSize: 14,
    lineHeight: 20,
  },
  heroTitle: {
    color: theme.colors.text,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "800",
  },
  heroCopy: {
    color: theme.colors.textSoft,
    fontSize: 15,
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  primaryButton: {
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: theme.colors.brand,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryButton: {
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: "rgba(18,105,94,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    color: theme.colors.brandStrong,
    fontSize: 15,
    fontWeight: "700",
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    width: "47%",
    padding: 16,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.line,
  },
  statLabel: {
    color: theme.colors.textSoft,
    fontSize: 13,
  },
  statValue: {
    color: theme.colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginTop: 6,
  },
  pill: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "rgba(18,105,94,0.10)",
    color: theme.colors.brandStrong,
    overflow: "hidden",
    fontSize: 12,
    fontWeight: "700",
  },
  sessionTakeaway: {
    color: theme.colors.text,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "700",
  },
  metaText: {
    color: theme.colors.textSoft,
    fontSize: 13,
    lineHeight: 18,
  },
  topicRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  topicChip: {
    paddingHorizontal: 12,
    minHeight: 36,
    borderRadius: 999,
    backgroundColor: theme.colors.bgSoft,
    borderWidth: 1,
    borderColor: theme.colors.line,
    justifyContent: "center",
  },
  topicChipActive: {
    backgroundColor: "rgba(18,105,94,0.12)",
    borderColor: "rgba(18,105,94,0.18)",
  },
  topicChipText: {
    color: theme.colors.textSoft,
    fontSize: 14,
    fontWeight: "600",
  },
  topicChipTextActive: {
    color: theme.colors.brandStrong,
  },
  chatList: {
    gap: 10,
  },
  chatBubble: {
    padding: 14,
    borderRadius: 22,
    gap: 6,
    maxWidth: "92%",
  },
  coachBubble: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.coachBubble,
  },
  learnerBubble: {
    alignSelf: "flex-end",
    backgroundColor: theme.colors.learnerBubble,
  },
  chatRole: {
    color: theme.colors.textSoft,
    fontSize: 12,
    fontWeight: "700",
  },
  chatText: {
    color: theme.colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  input: {
    minHeight: 112,
    borderRadius: theme.radius.md,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: theme.colors.line,
    padding: 14,
    textAlignVertical: "top",
    color: theme.colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  scoreBadge: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: theme.colors.brand,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreText: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "800",
  },
  listText: {
    color: theme.colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  callout: {
    color: theme.colors.text,
    fontSize: 16,
    lineHeight: 24,
  },
  flashcardList: {
    gap: 12,
  },
  flashcard: {
    padding: 16,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.cardMuted,
    gap: 8,
  },
  flashcardFront: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "800",
  },
  flashcardBack: {
    color: theme.colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  tipText: {
    color: theme.colors.textSoft,
    fontSize: 13,
    lineHeight: 18,
  },
  historyList: {
    gap: 12,
  },
  historyItem: {
    padding: 16,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.cardMuted,
    gap: 12,
  },
  historyMain: {
    gap: 8,
  },
  historySide: {
    alignItems: "flex-start",
    gap: 4,
  },
  historyScore: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  tabBar: {
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 16,
    flexDirection: "row",
    paddingHorizontal: 8,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: theme.colors.tabBg,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
    justifyContent: "space-between",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    gap: 5,
    paddingVertical: 6,
    borderRadius: 18,
  },
  tabItemActive: {
    backgroundColor: "rgba(18,105,94,0.08)",
  },
  tabIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(18,105,94,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  tabIconActive: {
    backgroundColor: theme.colors.brand,
  },
  tabIconText: {
    color: theme.colors.brandStrong,
    fontSize: 12,
    fontWeight: "800",
  },
  tabIconTextActive: {
    color: "#FFFFFF",
  },
  tabLabel: {
    color: theme.colors.textSoft,
    fontSize: 11,
    fontWeight: "700",
  },
  tabLabelActive: {
    color: theme.colors.text,
  },
});
