import { useCallback, useEffect, useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import MobileTrollGate from './components/MobileTrollGate';
import IntroSequence from './components/IntroSequence';
import Navbar from './components/Navbar';
import Snowfall from './components/Snowfall';
import NotificationSystem from './components/NotificationSystem';
import RandomSanta from './components/RandomSanta';
import BingleChat from './components/BingleChat';
import BingleInventoryModal from './components/BingleInventoryModal';
import Storefront from './stages/Storefront';
import AuctionStage from './stages/AuctionStage';
import DeliveryHub from './stages/DeliveryHub';
import ChatSupportStage from './stages/ChatSupportStage';
import SettingsStage from './stages/SettingsStage';
import HallOfShameStage from './stages/HallOfShameStage';
import FinalDelivery from './stages/FinalDelivery';
import SecretTrap from './components/ending/SecretTrap';
import BlackoutOutro from './components/ending/BlackoutOutro';

function SleighDashApp() {
  const { state, setActiveTab, toggleRealMute, discoverSecret, showToast } = useGame();
  const { stage, activeTab, isMobile, mobileIntroDone, isMuted } = state;
  const [showFinalReveal, setShowFinalReveal] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const handleIntroComplete = useCallback(() => setShowIntro(false), []);

  // Periodic keep-alive ping so active tabs & serverless health endpoint stay warm
  useEffect(() => {
    const pingServer = () => {
      fetch(`/api/ping?t=${Date.now()}`, { method: 'GET', cache: 'no-store', keepalive: true }).catch(() => {});
    };
    pingServer();
    const timer = setInterval(pingServer, 4 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  const DASHBOARD_TABS = [
    { id: 'STORE', label: '← Store' },
    { id: 'DELIVERY', label: 'Delivery & Map' },
    { id: 'CHAT', label: 'Chat & Refund' },
    ...(state.auctionUnlocked ? [{ id: 'AUCTION', label: 'Live Auction' }] : []),
    { id: 'SETTINGS', label: 'Settings & Captcha' },
    { id: 'HALL_OF_SHAME', label: 'Hall of Shame' },
  ];

  const isCinemaEnding = stage === 'SECRET_TRAP' || stage === 'OUTRO';

  if (showIntro && !isCinemaEnding) {
    return <IntroSequence onComplete={handleIntroComplete} />;
  }

  if (isMobile && !mobileIntroDone && !isCinemaEnding) {
    return <MobileTrollGate />;
  }

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-x-hidden text-[#252525] transition-transform duration-500 ${
        isCinemaEnding ? 'bg-black' : 'festive-bg'
      } ${state.santaGlitchBroken ? 'rotate-180 skew-x-3 saturate-200 contrast-125' : ''}`}
    >
      {state.santaGlitchBroken && !isCinemaEnding && (
        <div className="fixed inset-x-0 top-1/2 z-[70] -translate-y-1/2 rotate-180 px-4 text-center pointer-events-none">
          <div className="mx-auto inline-block rounded-2xl border-2 border-red-500 bg-black/90 px-6 py-4 text-white shadow-2xl">
            <p className="text-sm font-black text-red-400">
              🎅💥 TOLD YOU NOT TO CLICK SANTA!
            </p>
            <p className="mt-1 text-xs text-zinc-300">
              Website flipped &amp; glitched. Refresh the page (Cmd+R / F5) to fix it!
            </p>
          </div>
        </div>
      )}
      {!isCinemaEnding && <Snowfall />}
      {!isCinemaEnding && <RandomSanta />}
      {!isCinemaEnding && <Navbar />}
      {!isCinemaEnding && <NotificationSystem />}
      {state.showRedVignette && !isCinemaEnding && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 animate-pulse bg-black/35 shadow-[inset_0_0_130px_rgba(226,55,68,0.9)]"
        />
      )}

      {!isCinemaEnding && (
        <div className="flex-1">
          {showFinalReveal ? (
            <main className="relative z-10 mx-auto max-w-4xl px-4 py-6 sm:px-6">
              <button
                type="button"
                onClick={() => setShowFinalReveal(false)}
                className="mb-4 cursor-pointer rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-100"
              >
                ← Back to SleighDash Playground
              </button>
              <FinalDelivery />
            </main>
          ) : activeTab === 'STORE' ? (
            <Storefront />
          ) : (
            <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
              <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
                {DASHBOARD_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition ${
                      activeTab === tab.id
                        ? 'bg-white text-[#8f1d27] shadow-sm'
                        : 'border border-white/20 bg-[#3d0b12]/45 text-white/90 backdrop-blur-md hover:bg-[#3d0b12]/65'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                <div className="w-full space-y-5 lg:w-[60%]">
                  {activeTab === 'AUCTION' && <AuctionStage />}
                  {activeTab === 'DELIVERY' && <DeliveryHub />}
                  {activeTab === 'CHAT' && <ChatSupportStage />}
                  {activeTab === 'SETTINGS' && <SettingsStage />}
                  {activeTab === 'HALL_OF_SHAME' && (
                    <HallOfShameStage onOpenFinalReveal={() => setShowFinalReveal(true)} />
                  )}
                </div>

                <div className="w-full lg:w-[40%]">
                  <BingleChat />
                </div>
              </div>
            </main>
          )}
        </div>
      )}

      {!isCinemaEnding && (
        <footer className="relative z-10 border-t border-amber-900/15 bg-[#3d0b12]/10 py-3 text-center text-[11px] text-neutral-600 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-center gap-1.5 px-4">
            <button
              type="button"
              onClick={() => {
                discoverSecret('footer_dev_msg', 'Hidden Developer Note');
                showToast('Dev Note by Himanshu: "Bingle was never going to deliver on time."', 'info');
              }}
              className="cursor-pointer font-medium hover:text-neutral-900"
            >
              © 2026 SleighDash • Built by Himanshu
            </button>
            <button
              type="button"
              onClick={() => setShowIntro(true)}
              className="ml-2 cursor-pointer text-[10px] underline hover:text-neutral-900"
            >
              Replay Intro
            </button>
            <button
              type="button"
              onClick={toggleRealMute}
              aria-label={isMuted ? 'Unmute audio (genuine mute)' : 'Mute audio (genuine mute)'}
              aria-pressed={isMuted}
              title={isMuted ? 'Audio Muted — Click to Unmute' : 'Genuine Audio Mute'}
              className={`inline-flex h-2 w-2 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E23744] ${
                isMuted ? 'bg-[#E23744]' : 'bg-neutral-400 hover:bg-neutral-700'
              }`}
            />
          </div>
        </footer>
      )}

      {stage === 'SECRET_TRAP' && <SecretTrap />}
      {stage === 'OUTRO' && <BlackoutOutro />}
      <BingleInventoryModal />
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <SleighDashApp />
    </GameProvider>
  );
}
