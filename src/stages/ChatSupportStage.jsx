import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, RefreshCcw, Send, ShieldAlert } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getBingleReply } from '../utils/bingleBrain';
import { playDing, playError } from '../utils/soundFX';

const SUGGESTED_CHATS = [
  'Where is my order?',
  'I want a refund.',
  'Stop eating my food.',
  'Talk to your manager.',
  'I want to report Bingle.',
  'I want to cancel.',
  'Why is my price changing?',
];

const COMPLIMENT_SENTENCES = [
  'Bingle is so nice, funny, and the hardest working elf at the North Pole!',
  'I love SleighDash and Bingle did nothing wrong, he deserves a raise!',
  'Bingle is honestly hilarious and my favorite delivery CEO ever!',
];

const CUSTOM_TYPING_SCOLDS = [
  'why u trying bro?? u have sample questions right there 😭',
  'bro still typing custom paragraphs when the sample buttons are right above 💀',
  'I literally gave u sample questions, stop freelancing in my chat.',
];

export default function ChatSupportStage() {
  const {
    state,
    addUserChatMessage,
    sendBingleMessage,
    recordRageClick,
    unlockAchievement,
    showToast,
  } = useGame();

  const [input, setInput] = useState('');
  const [clausGptMode, setClausGptMode] = useState(false);
  const [forcedIdx, setForcedIdx] = useState(0);
  const [complimentIdx, setComplimentIdx] = useState(0);
  const [customMsgCount, setCustomMsgCount] = useState(0);
  const [refundStatus, setRefundStatus] = useState(null);
  const hasGreetedRef = useRef(false);
  const backspaceRef = useRef(false);

  const activeCompliment = COMPLIMENT_SENTENCES[complimentIdx % COMPLIMENT_SENTENCES.length];

  useEffect(() => {
    if (!hasGreetedRef.current) {
      hasGreetedRef.current = true;
      const greet = state.isMobile
        ? 'Poor man. Chatting on a phone?'
        : 'Welcome to premium desktop chat. It is still useless.';
      sendBingleMessage(greet, 400);
    }
  }, [sendBingleMessage, state.isMobile]);

  const handleChatSend = async (raw, isSuggested = false) => {
    const trimmed = raw.trim();
    if (!trimmed && !clausGptMode) return;
    recordRageClick(1);
    playDing();

    if (clausGptMode && !isSuggested) {
      // Auto-complete the full complimentary sentence even if user only typed part of it!
      const fullSentence = activeCompliment;
      setInput('');
      setForcedIdx(0);
      setComplimentIdx((i) => i + 1);
      addUserChatMessage(fullSentence);

      const smugReplies = [
        'aww thank you!! screenshot taken 📸',
        'finally someone appreciates my comedy and work ethic 😌',
        'facts. adding that to my CEO bio.',
      ];
      sendBingleMessage(smugReplies[complimentIdx % smugReplies.length], 900);
      return;
    }

    const text = trimmed;
    setInput('');
    addUserChatMessage(text);

    // Bigger message -> longer "Bingle is typing..." wait time!
    const typingWaitMs = Math.min(5200, Math.max(700, 900 + text.length * 85));

    if (!isSuggested) {
      const nextCustomCount = customMsgCount + 1;
      setCustomMsgCount(nextCustomCount);
      if (nextCustomCount === 1) {
        sendBingleMessage('k', Math.max(2600, typingWaitMs));
      } else {
        const scold = CUSTOM_TYPING_SCOLDS[(nextCustomCount - 2) % CUSTOM_TYPING_SCOLDS.length];
        sendBingleMessage(scold, typingWaitMs);
      }
      return;
    }

    const reply = await getBingleReply(text, state);
    sendBingleMessage(reply, typingWaitMs);
  };

  const handleRefundPortal = () => {
    recordRageClick(1);
    playError();
    setRefundStatus('Refund Approved! ...Wait, approved by whom? Not Bingle.');
    unlockAchievement(
      'failed_refund',
      'Failed Refund Department',
      'Attempted to get a refund from SleighDash.'
    );
    showToast('Bingle has rejected your refund.', 'danger');
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-[#E23744]" />
          <h2 className="text-lg font-extrabold text-neutral-900">
            Chat Troll &amp; Refund Portal
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setClausGptMode((v) => !v);
              setInput('');
              showToast(
                clausGptMode
                  ? 'ClausGPT Keyboard Hijack disabled.'
                  : 'ClausGPT Mode ON: try typing a complaint!',
                'warning'
              );
            }}
            className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold transition ${
              clausGptMode
                ? 'bg-[#E23744] text-white'
                : 'border border-neutral-300 bg-neutral-50 text-neutral-700'
            }`}
          >
            {clausGptMode ? 'ClausGPT Hijack: ON 🤖' : 'Try ClausGPT Mode 🤖'}
          </button>
          <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold text-neutral-600">
            {state.isMobile ? 'Mobile Mode 😭' : 'Desktop Mode'}
          </span>
        </div>
      </div>

      {/* Suggested Messages */}
      <div>
        <p className="mb-2 text-xs font-bold text-neutral-500 uppercase">
          Quick Questions for Bingle:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_CHATS.map((msg) => (
            <button
              key={msg}
              type="button"
              onClick={() => handleChatSend(msg, true)}
              className="cursor-pointer rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:border-[#E23744]/40 hover:bg-[#E23744]/5 hover:text-[#E23744]"
            >
              {msg}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Chat Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleChatSend(input, false);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onKeyDown={(e) => {
            if (!clausGptMode) return;
            if (e.key === 'Backspace') {
              e.preventDefault();
              backspaceRef.current = true;
              recordRageClick(1);
              setInput((prev) => `${prev.length > 0 ? prev.slice(0, -1) : ''}❤️`);
            } else {
              backspaceRef.current = false;
            }
          }}
          onChange={(e) => {
            if (!clausGptMode) {
              setInput(e.target.value);
              return;
            }
            if (backspaceRef.current) {
              backspaceRef.current = false;
              return;
            }
            recordRageClick(1);
            const ch = activeCompliment[forcedIdx % activeCompliment.length];
            setForcedIdx((i) => i + 1);
            setInput((prev) => prev + ch);
          }}
          placeholder={
            clausGptMode
              ? 'ClausGPT is listening... try typing anything'
              : 'Say anything to Bingle...'
          }
          className="flex-1 rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#E23744] focus:bg-white"
        />
        <button
          type="submit"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#E23744] px-4 py-2.5 text-sm font-bold text-white"
        >
          <span>Send</span>
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>

      {/* Refund Portal & Complaint Centre */}
      <div className="grid grid-cols-1 gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-neutral-900">
            <RefreshCcw className="h-4 w-4 text-[#E23744]" />
            The Refund Portal
          </h3>
          <p className="mt-1 text-xs text-neutral-500">
            Request a full 100% refund of your ₹0 order.
          </p>
          <button
            type="button"
            onClick={handleRefundPortal}
            className="mt-3 w-full cursor-pointer rounded-xl bg-neutral-900 py-2 text-xs font-bold text-white"
          >
            Request ₹0 Refund
          </button>
          {refundStatus && (
            <p className="mt-2 text-[11px] font-bold text-[#E23744]">{refundStatus}</p>
          )}
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-neutral-900">
            <ShieldAlert className="h-4 w-4 text-amber-600" />
            The Complaint Centre
          </h3>
          <p className="mt-1 text-xs text-neutral-500">
            Complaints filed: <strong>{state.complaintsFiled.length}</strong>
          </p>
          <button
            type="button"
            onClick={() => handleChatSend('I want to report Bingle.')}
            className="mt-3 w-full cursor-pointer rounded-xl border border-[#E23744]/40 bg-white py-2 text-xs font-bold text-[#E23744] hover:bg-[#E23744] hover:text-white"
          >
            File Official Complaint
          </button>
        </div>
      </div>
    </motion.section>
  );
}
