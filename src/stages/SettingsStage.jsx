import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Volume2, VolumeX } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { FakeClosePopup, FakeSantaCaptcha } from '../components/RagePlaygroundWidgets';
import { playDing, playError } from '../utils/soundFX';
import { getBingleReaction } from '../utils/bingleBrain';

export default function SettingsStage() {
  const { state, toggleRealMute, recordRageClick, showToast, sendBingleMessage } = useGame();

  const [christmasOn, setChristmasOn] = useState(true);
  const [bingleOn, setBingleOn] = useState(true);
  const [rageMode, setRageMode] = useState(false);
  const [showFakePopup, setShowFakePopup] = useState(false);

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-[#E23744]" />
          <h2 className="text-lg font-extrabold text-neutral-900">
            Settings Department &amp; Captcha
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setShowFakePopup(true)}
          className="cursor-pointer rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900"
        >
          Open VIP Popup
        </button>
      </div>

      {/* Troll Toggles */}
      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between rounded-xl border border-neutral-200 p-3">
          <div>
            <p className="font-bold text-neutral-900">Enable Christmas</p>
            <p className="text-xs text-neutral-500">Turning this off cancels December.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              recordRageClick(1);
              playError();
              setChristmasOn(true);
              const msg = getBingleReaction('settingsChristmas');
              showToast(msg, 'warning');
              sendBingleMessage(msg, 400);
            }}
            className="cursor-pointer rounded-lg bg-[#176B45] px-3 py-1.5 text-xs font-bold text-white"
          >
            {christmasOn ? 'ON (Locked)' : 'OFF'}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-neutral-200 p-3">
          <div>
            <p className="font-bold text-neutral-900">Disable Bingle</p>
            <p className="text-xs text-neutral-500">Remove Bingle from your order.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              recordRageClick(1);
              playError();
              setBingleOn(true);
              showToast('Error: Bingle is the administrator.', 'danger');
              sendBingleMessage(getBingleReaction('settingsAdmin'), 400);
            }}
            className="cursor-pointer rounded-lg bg-[#E23744] px-3 py-1.5 text-xs font-bold text-white"
          >
            {bingleOn ? 'Bingle Active' : 'Disabled'}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-neutral-200 p-3">
          <div>
            <p className="font-bold text-neutral-900">Rage Mode</p>
            <p className="text-xs text-neutral-500">Boosts Bingle’s sarcasm by 200%.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              recordRageClick(1);
              playDing();
              setRageMode((r) => !r);
              showToast(rageMode ? 'Rage Mode off (Bingle is still annoying).' : 'Rage Mode ON 🔥');
              sendBingleMessage(getBingleReaction('settingsRage', { nextOn: !rageMode }), 400);
            }}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold ${
              rageMode ? 'bg-[#E23744] text-white' : 'bg-neutral-200 text-neutral-800'
            }`}
          >
            {rageMode ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Genuine Audio Mute */}
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
          <div>
            <p className="font-bold text-neutral-900">Real Audio Mute (Actually Works)</p>
            <p className="text-xs text-neutral-500">Genuinely mutes all Web Audio sound effects.</p>
          </div>
          <button
            type="button"
            onClick={toggleRealMute}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white"
          >
            {state.isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{state.isMuted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>
      </div>

      {/* Fake Santa Captcha */}
      <FakeSantaCaptcha />

      {showFakePopup && <FakeClosePopup onClose={() => setShowFakePopup(false)} />}
    </motion.section>
  );
}
