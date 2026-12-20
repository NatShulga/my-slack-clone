'use client';

interface MessageInputProps {
    value: string,
    onChange: (value: string) => void,
    onSend: (e: React.FormEvent) => void;
}

export default function MessageInput({value, onChange, onSend}: MessageInputProps) {
      return (
    <form onSubmit={onSend} className="p-4 border-t border-[#333538] bg-[#1f2024]">
      <input
        type="text"
        className="w-full bg-[#2f3136] text-white px-4 py-2 rounded-full outline-none placeholder-gray-500"
        placeholder="Напишите сообщение..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </form>
  );

}

