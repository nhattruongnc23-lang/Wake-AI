// Adapter thuần: Discord bot gửi các tin đã chuẩn hóa vào đây.
// Bot cần tự lấy message reference/replied message từ Discord API trước khi gọi.
export function buildDiscordContext({ currentMessage, repliedMessage = null, continuationMessages = [] } = {}) {
  const ordered = [...continuationMessages, repliedMessage, currentMessage].filter(Boolean);
  const seen = new Set();
  return ordered.filter((message) => {
    const id = message.id || `${message.authorId || "?"}:${message.content || ""}`;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  }).map((message) => ({
    id: message.id || null,
    authorId: message.authorId || null,
    authorName: message.authorName || "unknown",
    content: String(message.content || "").slice(0, 12000),
    replyToId: message.replyToId || null,
    attachments: (message.attachments || []).map((item) => ({
      name: item.name || null,
      contentType: item.contentType || null,
      description: item.description || null,
      url: item.url || null
    }))
  }));
}
