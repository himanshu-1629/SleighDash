import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Bot, Crown, Send } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { playDing, playError, playVineBoom } from '../utils/soundFX';

const QUICK_PROMPTS = [
  'Where is my delivery?',
  'Please deliver my order.',
  'I want to talk to a manager.',
];

function getScriptedReply(text, msgCount) {
  const lower = text.toLowerCase();
  if (lower.includes('matcha') || lower.includes('alt') || lower.includes('scam')) {
    return {
      text: 'WHO TOLD YOU ABOUT THAT?! ...I mean, thank you for contacting SleighDash.',
      secret: true,
    };
  }
  if (lower.includes('manager') || lower.includes('ceo') || lower.includes('refund')) {
    return { text: 'I am the manager.' };
  }
  if (lower.includes('where') || lower.includes('delivery') || lower.includes('order')) {
    return { text: 'Have you tried believing in Christmas?' };
  }
  if (lower.includes('please') || lower.includes('deliver') || lower.includes('fast')) {
    return { text: 'Your patience has been forwarded to the North Pole.' };
  }
  if (msgCount >= 2) {
    return { text: `You have complained ${msgCount + 1} times. Ticket priority lowered.` };
  }
  return { text: 'Thank you for screaming into the void. Your frustration is valued.' };
}

export default function SupportStage() {
  const {
    state,
    dispatch,
    increaseETA,
    updateOrderStatus,
    sendBingleMessage,
    addUserChatMessage,
    recordRageClick,
    advanceStage,
    discoverSecret,
    showToast,
    scheduleTimer,
  } = useGame();

  const [input, setInput] = useState('');
  const [userMsgCount, setUserMsgCount] = useState(0);
  const bottomRef = useRef(null);
  const hasRevealedCeoRef = useRef(false);

  const ticket = state.supportTicket;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticket.messages]);

  const triggerCeoReveal = useCallback(() => {
    if (hasRevealedCeoRef.current) return;
    hasRevealedCeoRef.current = true;
    playVineBoom();
    updateOrderStatus('CEO Takeover — Greeting Sent to Live Auction');

    dispatch({
      type: 'ESCALATE_SUPPORT',
      queuePos: 1,
      assignedTo: 'CEO Bingle 👑',
      resolutionMins: 1,
      isCeoRevealed: true,
    });

    showToast('CEO Bingle has entered the chat.', 'danger');
    sendBingleMessage(
      'Plot twist. I own this entire company. Since you people are so desperate for this greeting, let’s see who deserves it.',
      500
    );

    scheduleTimer(() => {
      advanceStage('AUCTION');
    }, 2800);
  }, [advanceStage, dispatch, scheduleTimer, sendBingleMessage, showToast, updateOrderStatus]);

  const submitSupportText = (rawText) => {
    const text = rawText.trim();
    if (!text || ticket.isCeoRevealed) return;

    recordRageClick(1);
    playDing();
    setInput('');

    dispatch({
      type: 'ADD_SUPPORT_MESSAGE',
      message: { id: `u-${Date.now()}`, sender: 'user', text },
    });
    addUserChatMessage(text);

    const reply = getScriptedReply(text, userMsgCount);
    setUserMsgCount((c) => c + 1);

    if (reply.secret) {
      discoverSecret('support_secret_phrase', 'Secret Support Phrase');
    }

    scheduleTimer(() => {
      playDing();
      dispatch({
        type: 'ADD_SUPPORT_MESSAGE',
        message: { id: `s-${Date.now()}`, sender: 'support', text: reply.text },
      });
    }, 450);
  };

  const handleEscalate = () => {
    if (ticket.isCeoRevealed) return;
    recordRageClick(1);
    playError();

    const esc = ticket.escalations + 1;
    if (esc === 1) {
      increaseETA(12);
      updateOrderStatus(`Ticket ${ticket.id} — Reassigned`);
      dispatch({
        type: 'ESCALATE_SUPPORT',
        queuePos: 47,
        assignedTo: 'Intern Elf (On Lunch)',
        resolutionMins: 25,
      });
      showToast('Ticket reassigned. Queue jumped to #47.', 'warning');
      sendBingleMessage('bro really escalated a ₹0 order 😭', 450);
    } else if (esc === 2) {
      increaseETA(20);
      dispatch({
        type: 'ESCALATE_SUPPORT',
        queuePos: 128,
        assignedTo: "Santa's Voicemail",
        resolutionMins: 99,
      });
      showToast('Queue jumped to #128. Resolution: 99 mins.', 'danger');
      sendBingleMessage('your patience has been forwarded to the North Pole.', 450);
    } else {
      triggerCeoReveal();
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-900 text-white">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-neutral-900 sm:text-base">
              SleighDash Support • {ticket.id}
            </h2>
            <p className="text-xs text-neutral-500">
              Assigned: <strong className="text-neutral-800">{ticket.assignedTo}</strong> • Est.{' '}
              {ticket.resolutionMins} mins
            </p>
          </div>
        </div>

        <span className="rounded-full bg-[#E23744]/10 px-3 py-1 text-xs font-black text-[#E23744]">
          Queue #{ticket.queuePos}
        </span>
      </div>

      {ticket.isCeoRevealed ? (
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="my-6 flex flex-col items-center rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-amber-500 via-[#E23744] to-neutral-950 p-7 text-center text-white shadow-xl"
        >
          <Crown className="mb-2 h-10 w-10 text-amber-300" />
          <h3 className="text-xl font-black tracking-tight sm:text-2xl">
            &ldquo;Plot twist. I own this entire company.&rdquo;
          </h3>
          <p className="mt-2 text-xs font-semibold text-amber-100">
            Entering CEO Bingle&apos;s Live Ransom Auction...
          </p>
        </motion.div>
      ) : (
        <>
          <div className="my-4 max-h-52 space-y-2.5 overflow-y-auto rounded-xl bg-neutral-50 p-3">
            {ticket.messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[84%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm ${
                    m.sender === 'user'
                      ? 'rounded-br-sm bg-[#E23744] font-medium text-white'
                      : 'rounded-bl-sm border border-neutral-200 bg-white text-neutral-800'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => submitSupportText(prompt)}
                className="cursor-pointer rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-semibold text-neutral-700 transition hover:border-[#E23744]/40 hover:bg-[#E23744]/5 hover:text-[#E23744]"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitSupportText(input);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your complaint (or a secret clue)..."
                className="flex-1 rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#E23744] focus:bg-white"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#E23744] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#c92a36]"
              >
                <span>Send</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>

            <button
              type="button"
              onClick={handleEscalate}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-400 bg-amber-50 px-4 py-2.5 text-xs font-extrabold text-amber-900 transition hover:bg-amber-100"
            >
              <ArrowUpRight className="h-4 w-4" />
              <span>Escalate Ticket ({ticket.escalations}/3)</span>
            </button>
          </div>
        </>
      )}
    </motion.section>
  );
}
