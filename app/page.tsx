"use client";
import { useState, useEffect } from "react";
import MessageInput from "@/components/MessageInput";
import { Message } from "@/components/ChatArea";

const MY_USER_ID = "e6e50d73-0d94-4400-8e9c-a915801ec5b6";

interface ApiChannel {
  id: string;
  name: string;
}

interface ApiMessage {
  id: string;
  content: string;
  channelId: string;
  createdAt: string;
  userId: string;
  user: { name: string };
}

// Одно место, где сообщение с сервера превращается в сообщение для экрана
function toMessage(m: ApiMessage): Message {
  return {
    id: m.id,
    user: m.user.name,
    text: m.content,
    time: new Date(m.createdAt).toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    isMine: m.userId === MY_USER_ID,
  };
}

export default function ChatPage() {
  const [channels, setChannels] = useState<ApiChannel[]>([]);
  const [activeChannelId, setActiveChannelId] = useState("");
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [newMessage, setNewMessage] = useState("");

  // При открытии страницы загружаем каналы и сообщения
  useEffect(() => {
    async function loadData() {
      try {
        const [chRes, msgRes] = await Promise.all([
          fetch("/api/channels"),
          fetch("/api/messages"),
        ]);
        if (!chRes.ok || !msgRes.ok) throw new Error("Ошибка загрузки");

        const channelsData: ApiChannel[] = await chRes.json();
        const messagesData: ApiMessage[] = await msgRes.json();

        // Для каждого канала заводим пустой список, потом раскладываем сообщения
        const grouped: Record<string, Message[]> = {};
        for (const c of channelsData) grouped[c.id] = [];
        for (const m of messagesData) grouped[m.channelId]?.push(toMessage(m));

        // Открываем последний выбранный канал, если он ещё существует
        const saved = localStorage.getItem("activeChannelId");
        const startId =
          channelsData.find((c) => c.id === saved)?.id ??
          channelsData[0]?.id ??
          "";

        setChannels(channelsData);
        setMessages(grouped);
        setActiveChannelId(startId);
      } catch (err) {
        console.error("Не удалось загрузить данные:", err);
      }
    }

    loadData();
  }, []);

  const selectChannel = (id: string) => {
    setActiveChannelId(id);
    localStorage.setItem("activeChannelId", id);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChannelId) return;

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: newMessage,
          channelId: activeChannelId,
          userId: MY_USER_ID,
        }),
      });
      if (!res.ok) throw new Error(`Ошибка ${res.status}`);

      const created: ApiMessage = await res.json();

      setMessages((prev) => ({
        ...prev,
        [activeChannelId]: [...(prev[activeChannelId] ?? []), toMessage(created)],
      }));
      setNewMessage("");
    } catch (err) {
      console.error("Не удалось отправить сообщение:", err);
    }
  };

  const activeChannel = channels.find((c) => c.id === activeChannelId);

  return (
    <div className="flex h-screen bg-[#1a1b1e] text-white font-sans">
      <div className="w-64 bg-[#25262a] border-r border-[#333538] flex flex-col">
        <div className="p-4 border-b border-[#333538]">
          <h2 className="font-bold">Каналы</h2>
        </div>
        <div className="flex-1 p-2">
          {channels.map((channel) => (
            <button
              key={channel.id}
              onClick={() => selectChannel(channel.id)}
              className={`w-full text-left px-3 py-2 rounded-md mb-1 text-sm ${
                activeChannelId === channel.id
                  ? "bg-[#3a3c42] text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              # {channel.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="h-14 border-b border-[#333538] flex items-center px-6 bg-[#1f2024]">
          <h2 className="text-lg font-medium">
            {activeChannel ? `# ${activeChannel.name}` : ""}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {(messages[activeChannelId] ?? []).map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[70%] ${
                msg.isMine ? "ml-auto items-end" : "mr-auto items-start"
              }`}
            >
              <div
                className={`rounded-2xl px-4 py-2 text-sm ${
                  msg.isMine
                    ? "bg-blue-600 text-white rounded-br-sm"
                    : "bg-[#34363a] text-gray-200 rounded-bl-sm"
                }`}
              >
                {!msg.isMine && (
                  <div className="text-xs font-semibold text-blue-400 mb-1">
                    {msg.user}
                  </div>
                )}
                {msg.text}
              </div>
              <div className="text-xs text-gray-500 mt-1">{msg.time}</div>
            </div>
          ))}
        </div>

        <MessageInput
          value={newMessage}
          onChange={setNewMessage}
          onSend={sendMessage}
        />
      </div>
    </div>
  );
}
