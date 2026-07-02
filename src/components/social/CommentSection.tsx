import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/shared/AppText';
import { ActionButton } from '@/components/shared/ActionButton';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { timeAgo } from '@/lib/format';
import type { Comment } from '@/lib/types';

type CommentSectionProps = {
  comments: Comment[];
  onAddComment: (body: string) => void;
};

export function CommentSection({ comments, onAddComment }: CommentSectionProps) {
  const [text, setText] = useState('');

  function submit() {
    if (!text.trim()) return;
    onAddComment(text);
    setText('');
  }

  return (
    <View style={styles.wrap}>
      <AppText variant="label" muted>
        Comments ({comments.length})
      </AppText>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Leave a supportive comment..."
          placeholderTextColor={Colors.textMuted}
          value={text}
          onChangeText={setText}
          multiline
        />
        <ActionButton label="Post" onPress={submit} compact style={styles.postBtn} />
      </View>

      {comments.map((c) => (
        <View key={c.id} style={styles.comment}>
          <AppText variant="caption" bold>
            {c.userName}
          </AppText>
          <AppText variant="body">{c.body}</AppText>
          <AppText variant="caption" muted>
            {timeAgo(c.createdAt)}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.md },
  inputRow: { gap: Spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    fontFamily: Fonts.sans.regular,
    fontSize: 15,
    color: Colors.text,
    backgroundColor: Colors.background,
    minHeight: 72,
    textAlignVertical: 'top',
  },
  postBtn: { alignSelf: 'flex-end' },
  comment: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.xs,
  },
});
