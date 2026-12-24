import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crown, MessageCircle } from 'lucide-react';
import { useGame } from '../context/GameContext';

export default function BingleChat() {
  const { state, handleBingleKillTap } = useGame();
  const bottomRef = useRef(null);

  const isCeo =
    state.supportTicket.isCeoRevealed ||
    state.stage === 'AUCTION' ||
    state.stage === 'FINAL_DELIVERY';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages, state.isBingleTyping]);

  const handleAvatarClick = () => {
    // Only clickable AFTER user unlocks the 3-tap Bingle kill hint!
    if (!state.bingleKillUnlocked) return;
    handleBingleKillTap();
  };

  return (
    <aside
      aria-label="Live Bingle Chat"
      className="flex h-[440px] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white/95 shadow-md backdrop-blur-xs lg:sticky lg:top-24 lg:h-[580px]"
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between border-b px-4 py-3 ${
          isCeo
            ? 'border-amber-300/60 bg-neutral-950 text-white'
            : 'border-neutral-200 bg-neutral-50/90 text-neutral-900'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleAvatarClick}
            disabled={!state.bingleKillUnlocked}
            title={state.bingleKillUnlocked ? 'Tap Bingle 3 times!' : 'Bingle'}
            className={`relative flex h-9 w-9 items-center justify-center rounded-full bg-[#176B45]/15 text-lg transition ${
              state.bingleKillUnlocked
                ? 'cursor-pointer ring-2 ring-red-500 animate-pulse hover:scale-110 active:scale-95'
                : 'cursor-default'
            }`}
          >
            <span role="img" aria-label="Bingle">
              🧝‍♂️
            </span>
            <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </button>
          <div>
            <p className="flex items-center gap-1.5 text-sm font-bold">
              <span>{isCeo ? 'CEO Bingle' : 'Bingle — SleighDash Elf'}</span>
              {isCeo && <Crown className="h-3.5 w-3.5 text-amber-400" />}
            </p>
            <p className={`text-[11px] font-medium ${isCeo ? 'text-amber-300' : 'text-emerald-600'}`}>
              {state.isBingleTyping ? 'Typing...' : 'Online • Unbothered'}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-[#E23744]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#E23744]">
          <MessageCircle className="h-3 w-3" />
          Live
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAFAFA] px-4 py-4">
        <AnimatePresence initial={false}>
          {state.messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-center"
                >
                  <span className="rounded-full bg-neutral-200/80 px-3 py-1 text-center text-[11px] font-medium text-neutral-600">
                    {msg.text}
                  </span>
                </motion.div>
              );
            }

            if (msg.sender === 'user') {
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="flex flex-col items-end"
                >
                  <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-[#E23744] px-3.5 py-2.5 text-sm font-medium text-white shadow-xs">
                    <p className="break-words">{msg.text}</p>
                  </div>
                  <span className="mt-1 pr-1 text-[10px] text-neutral-400">{msg.timestamp}</span>
                </motion.div>
              );
            }

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="flex items-end gap-2"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#176B45]/10 text-sm">
                  🧝‍♂️
                </div>
                <div className="flex flex-col items-start">
                  <div className="max-w-[86%] rounded-2xl rounded-bl-sm border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-800 shadow-xs">
                    <p className="break-words">{msg.text}</p>
                  </div>
                  <span className="mt-1 pl-1 text-[10px] text-neutral-400">{msg.timestamp}</span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Typing Indicator */}
        <AnimatePresence>
          {state.isBingleTyping && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="flex items-center gap-2 text-xs text-neutral-500"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#176B45]/10 text-sm">
                🧝‍♂️
              </div>
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-neutral-200 bg-white px-3 py-2 shadow-xs">
                <span className="flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 [animation-delay:300ms]" />
                </span>
                <span className="text-[11px] font-medium text-neutral-500">
                  Bingle is typing...
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>
    </aside>
  );
}
