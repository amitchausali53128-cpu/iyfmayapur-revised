import { useState } from 'react';

export default function ClockPicker({ label, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState('hours'); // 'hours' or 'minutes'

  const [hoursRaw, minutesRaw] = String(value || "04:30").split(":").map(Number);
  const hours = Number.isFinite(hoursRaw) ? hoursRaw : 4;
  const minutes = Number.isFinite(minutesRaw) ? minutesRaw : 30;

  const handleSelectNumber = (num) => {
    if (view === 'hours') {
      const formattedHour = String(num).padStart(2, '0');
      const formattedMin = String(minutes).padStart(2, '0');
      onChange(`${formattedHour}:${formattedMin}`);
      setView('minutes');
    } else {
      const formattedHour = String(hours).padStart(2, '0');
      const formattedMin = String(num).padStart(2, '0');
      onChange(`${formattedHour}:${formattedMin}`);
      setIsOpen(false);
      setView('hours');
    }
  };

  const getPositionStyles = (index, total) => {
    const angle = (index * 360) / total - 90;
    const radius = 76;
    return {
      transform: `rotate(${angle}deg) translate(${radius}px) rotate(${-angle}deg)`,
    };
  };

  const hoursArray = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const minutesArray = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  return (
    <div className="flex w-full flex-col">
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#3f3f46]">
        {label}
      </label>

      {/* Material Outlined Time Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex h-11 w-full cursor-pointer items-center justify-between rounded-xl border border-[#d4d4d8] bg-[#fafafa] px-3.5 font-mono text-sm font-medium text-[#111111] transition-all hover:border-[#f97316]/70 hover:bg-white focus:border-[#f97316] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#f97316]/15"
      >
        <span>{value || "Select"}</span>
        <span className="font-sans text-xs font-semibold text-[#ea580c]">
          Select
        </span>
      </button>

      {/* Material 3 Time Picker Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="fixed inset-0" onClick={() => setIsOpen(false)} />

          <div className="relative z-50 flex w-72 flex-col items-center rounded-[28px] border border-[#e4e4e7] bg-white p-6 text-[#111111] shadow-[0_24px_60px_rgba(0,0,0,0.3)]">
            <p className="mb-3 self-start text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]">
              {label}
            </p>

            {/* Header Display Selector */}
            <div className="mb-5 flex items-center gap-2 font-mono text-3xl font-semibold">
              <button
                type="button"
                onClick={() => setView('hours')}
                className={`rounded-xl px-3 py-1.5 transition-colors ${
                  view === 'hours'
                    ? 'bg-orange-100 text-[#ea580c]'
                    : 'bg-[#f4f4f5] text-[#3f3f46] hover:bg-[#e4e4e7]'
                }`}
              >
                {String(hours).padStart(2, '0')}
              </button>
              <span className="text-[#71717a]">:</span>
              <button
                type="button"
                onClick={() => setView('minutes')}
                className={`rounded-xl px-3 py-1.5 transition-colors ${
                  view === 'minutes'
                    ? 'bg-orange-100 text-[#ea580c]'
                    : 'bg-[#f4f4f5] text-[#3f3f46] hover:bg-[#e4e4e7]'
                }`}
              >
                {String(minutes).padStart(2, '0')}
              </button>
            </div>

            {/* Circular Clock Face Canvas */}
            <div className="relative flex h-52 w-52 select-none items-center justify-center rounded-full bg-[#f4f4f5]">
              <div className="z-10 h-2.5 w-2.5 rounded-full bg-[#f97316]" />
              <div
                className="absolute bottom-1/2 left-[calc(50%-1px)] w-0.5 origin-bottom bg-[#f97316]/80 transition-transform duration-200"
                style={{
                  height: '76px',
                  transform: `rotate(${view === 'hours' ? (hours % 12) * 30 : minutes * 6}deg)`
                }}
              />

              {view === 'hours' ? (
                hoursArray.map((num, i) => {
                  const isSelected = hours === num || (num === 12 && hours === 0);
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleSelectNumber(num === 12 ? 0 : num)}
                      style={getPositionStyles(i, 12)}
                      className={`absolute flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-sm font-semibold transition-all duration-150 ${
                        isSelected
                          ? 'z-20 scale-110 bg-[#f97316] text-white shadow-md'
                          : 'text-[#111111] hover:bg-orange-100'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })
              ) : (
                minutesArray.map((num, i) => {
                  const isSelected = minutes === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleSelectNumber(num)}
                      style={getPositionStyles(i, 12)}
                      className={`absolute flex h-9 w-9 cursor-pointer items-center justify-center rounded-full font-mono text-xs font-semibold transition-all duration-150 ${
                        isSelected
                          ? 'z-20 scale-110 bg-[#f97316] text-white shadow-md'
                          : 'text-[#111111] hover:bg-orange-100'
                      }`}
                    >
                      {String(num).padStart(2, '0')}
                    </button>
                  );
                })
              )}
            </div>

            <div className="mt-5 flex w-full items-center justify-between text-xs text-[#71717a]">
              <span>
                Selecting <strong className="capitalize text-[#ea580c]">{view}</strong>
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="cursor-pointer rounded-full bg-[#111111] px-4 py-1.5 font-semibold text-white transition hover:bg-[#27272a]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}