"use client";

export interface Message {
  id: string | number;
  user: string;
  text: string;
  time: string;
  isMine: boolean;
}

interface ChatAreaProps {
  activeChannel: string;
  messages: Message[];
}

export default function ChatArea({ activeChannel, messages }: ChatAreaProps) {
  return (
    <div className="flex-1 flex flex-col">
      <div className="h-14 border-b border-[#333538] flex items-center px-6 bg-[#1f2024]">
        <h2 className="text-lg font-medium">{activeChannel}</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((msg) => (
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
    </div>
  );
}
