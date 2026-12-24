import { Clock, Compass, Headphones, PackageCheck, Settings, Truck, KeyRound } from 'lucide-react';
import { useGame } from '../context/GameContext';

const TABS = [
  { id: 'DRIVER', label: 'Driver', icon: Truck },
  { id: 'EXPLORE', label: 'Explore Map', icon: Compass },
  { id: 'CONTROL_CENTRE', label: 'Control Centre', icon: Settings },
  { id: 'SUPPORT', label: 'Support', icon: Headphones },
];

export default function OrderTracker() {
  const { state, advanceStage } = useGame();
  const isLockedStage = state.stage === 'AUCTION' || state.stage === 'FINAL_DELIVERY';

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#176B45]/10 text-[#176B45]">
            <PackageCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-black tracking-wider text-neutral-400 uppercase">
                ORDER {state.orderId}
              </span>
              <span className="rounded bg-neutral-100 px-2 py-0.5 text-[11px] font-bold text-neutral-600">
                1x Merry Christmas Greeting (₹0)
              </span>
              {state.discoveredSecrets.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded bg-purple-100 px-2 py-0.5 text-[11px] font-bold text-purple-800">
                  <KeyRound className="h-3 w-3" />
                  Secrets: {state.discoveredSecrets.length}/10
                </span>
              )}
            </div>
            <p className="mt-0.5 text-sm font-extrabold text-neutral-900 sm:text-base">
              {state.orderStatus}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-[#E23744]/20 bg-[#E23744]/10 px-3 py-1.5 text-xs font-extrabold text-[#E23744]">
            <Clock className="h-3.5 w-3.5" />
            <span>
              {state.stage === 'FINAL_DELIVERY'
                ? 'Arriving Now'
                : `ETA: ${state.etaMinutes} min${state.etaMinutes === 1 ? '' : 's'}`}
            </span>
          </div>

          {!isLockedStage && (
            <div className="flex flex-wrap items-center gap-1.5">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = state.stage === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => advanceStage(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-neutral-900 text-white'
                        : 'border border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
