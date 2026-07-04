import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import ScreenHeader from "../../components/ScreenHeader";
import Bouncy from "../../components/Bouncy";
import LoadingScreen from "../../components/LoadingScreen";
import { colors, fonts, radii, roleTheme, spacing } from "../../theme/theme";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import { getDirectMessages, getGroupMessages } from "../../api/chat";
import { Message } from "../../api/types";

type Params = { type: "group" | "direct"; groupId?: string; userId?: string; title: string };

export default function ChatConversationScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { groupId, userId, type, title } = route.params as Params;
  const { user } = useAuth();
  const { socket } = useSocket();
  const theme = roleTheme[user?.role ?? "STUDENT"];

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const listRef = useRef<FlatList>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      const data = type === "group" ? await getGroupMessages(groupId!) : await getDirectMessages(userId!);
      setMessages(data);
      setLoading(false);
    })();
  }, [groupId, userId, type]);

  useEffect(() => {
    if (!socket) return;
    if (type === "group" && groupId) socket.emit("join:group", groupId);

    const onGroupMessage = (msg: Message & { group?: { id: string } }) => {
      if (type === "group" && (msg as any).group?.id === groupId) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    const onDirectMessage = (msg: Message) => {
      if (type === "direct" && (msg.sender?.id === userId || msg.recipientUser?.id === userId)) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    const onTypingStart = (payload: { userId: string; groupId?: string }) => {
      const relevant = type === "group" ? payload.groupId === groupId : payload.userId === userId;
      if (relevant) setTyping(true);
    };
    const onTypingStop = (payload: { userId: string; groupId?: string }) => {
      const relevant = type === "group" ? payload.groupId === groupId : payload.userId === userId;
      if (relevant) setTyping(false);
    };

    socket.on("chat:group:message", onGroupMessage);
    socket.on("chat:direct:message", onDirectMessage);
    socket.on("typing:start", onTypingStart);
    socket.on("typing:stop", onTypingStop);

    return () => {
      if (type === "group" && groupId) socket.emit("leave:group", groupId);
      socket.off("chat:group:message", onGroupMessage);
      socket.off("chat:direct:message", onDirectMessage);
      socket.off("typing:start", onTypingStart);
      socket.off("typing:stop", onTypingStop);
    };
  }, [socket, type, groupId, userId]);

  const send = useCallback(() => {
    if (!text.trim() || !socket) return;
    if (type === "group") {
      socket.emit("chat:group:message", { groupId, content: text.trim() });
    } else {
      socket.emit("chat:direct:message", { recipientId: userId, content: text.trim() });
    }
    setText("");
    socket.emit("typing:stop", type === "group" ? { groupId } : { recipientId: userId });
  }, [text, socket, type, groupId, userId]);

  const onChangeText = (val: string) => {
    setText(val);
    if (!socket) return;
    socket.emit("typing:start", type === "group" ? { groupId } : { recipientId: userId });
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("typing:stop", type === "group" ? { groupId } : { recipientId: userId });
    }, 1500);
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title={title} subtitle={typing ? "typing..." : undefined} gradient={theme.gradient} onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
        {loading ? (
          <LoadingScreen label="Loading messages..." />
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(m) => m.id}
            contentContainerStyle={styles.list}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
            renderItem={({ item, index }) => {
              const mine = item.sender?.id === user?.id;
              return (
                <MotiView
                  from={{ opacity: 0, translateY: 10, scale: 0.96 }}
                  animate={{ opacity: 1, translateY: 0, scale: 1 }}
                  transition={{ type: "timing", duration: 220 }}
                  style={[styles.bubbleRow, mine ? styles.bubbleRowMine : styles.bubbleRowTheirs]}
                >
                  {!mine && type === "group" ? (
                    <Text style={styles.senderName}>{item.sender?.name}</Text>
                  ) : null}
                  <View style={[styles.bubble, mine ? { backgroundColor: theme.accent } : styles.bubbleTheirs]}>
                    <Text style={[styles.bubbleText, mine && { color: colors.white }]}>{item.content}</Text>
                  </View>
                </MotiView>
              );
            }}
          />
        )}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor={colors.textMuted}
            value={text}
            onChangeText={onChangeText}
            multiline
          />
          <Bouncy onPress={send} style={[styles.sendBtn, { backgroundColor: theme.accent }]}>
            <Ionicons name="send" size={18} color={colors.white} />
          </Bouncy>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  list: { padding: spacing.md, gap: 8 },
  bubbleRow: { maxWidth: "78%", marginBottom: 8 },
  bubbleRowMine: { alignSelf: "flex-end", alignItems: "flex-end" },
  bubbleRowTheirs: { alignSelf: "flex-start", alignItems: "flex-start" },
  senderName: { fontFamily: fonts.body, fontSize: 11, color: colors.textMuted, marginBottom: 2, marginLeft: 6 },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: radii.md },
  bubbleTheirs: { backgroundColor: colors.surfaceAlt },
  bubbleText: { fontFamily: fonts.body, fontSize: 14.5, color: colors.text },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.text,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
});
