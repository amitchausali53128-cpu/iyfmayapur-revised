import { useEffect, useId, useRef, useState } from "react";

function parseTime24(rawValue) {
  if (typeof rawValue !== "string" || !rawValue.trim()) {
    return null;
  }

  const match = rawValue.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();

  if (!Number.isFinite(hours) || !Number.isFinite(minutes) || minutes < 0 || minutes > 59) {
    return null;
  }

  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    if (hours === 12) hours = 0;
    if (meridiem === "PM") hours += 12;
  } else if (hours < 0 || hours > 23) {
    return null;
  }

  return { hours, minutes };
}

function formatTime24(hours24, minutes) {
  return `${String(hours24).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function formatTime12Label(hours24, minutes) {
  const period = hours24 >= 12 ? "PM" : "AM";
  const hour12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hour12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
}

export default function ClockPicker({ label, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState("hours"); // 'hours' or 'minutes'
  const dialogRef = useRef(null);
  const titleId = useId();
  const triggerId = useId();

  const parsed = parseTime24(value);
  const defaultHours = /sleep/i.test(String(label || "")) ? 22 : 4;
  const defaultMinutes = /sleep/i.test(String(label || "")) ? 0 : 30;
  const hours = parsed ? parsed.hours : defaultHours;
  const minutes = parsed ? parsed.minutes : defaultMinutes;

  const isPM = hours >= 12;
  const displayHour12 = hours % 12 === 0 ? 12 : hours % 12;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Fallback light-dismiss for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return undefined;

    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (event) => {
      pressedOutside = isOutside(event);
    };
    const onPointerUp = (event) => {
      if (pressedOutside && isOutside(event) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handleOpen = () => {
    setView("hours");
    setIsOpen(true);
  };

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = "";
    }
    setIsOpen(false);
    setView("hours");
  };

  const handleMeridiemChange = (nextPM) => {
    const nextHour24 = nextPM
      ? hours < 12
        ? hours + 12
        : hours
      : hours >= 12
        ? hours - 12
        : hours;
    onChange(formatTime24(nextHour24, minutes));
  };

  const handleSelectNumber = (num) => {
    if (view === "hours") {
      const baseHour12 = num === 12 ? 0 : num;
      const nextHour24 = isPM ? baseHour12 + 12 : baseHour12;
      onChange(formatTime24(nextHour24, minutes));
      setView("minutes");
    } else {
      onChange(formatTime24(hours, num));
      setIsOpen(false);
      setView("hours");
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
      <label
        htmlFor={triggerId}
        className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#3f3f46]"
      >
        {label}
      </label>

      {/* Material Outlined Time Trigger */}
      <button
        id={triggerId}
        type="button"
        onClick={handleOpen}
        className="flex h-11 w-full cursor-pointer items-center justify-between rounded-xl border border-[#d4d4d8] bg-[#fafafa] px-3.5 font-mono text-sm font-medium text-[#111111] transition-all hover:border-[#f97316]/70 hover:bg-white focus:border-[#f97316] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#f97316]/15"
      >
        <span>{parsed ? formatTime12Label(parsed.hours, parsed.minutes) : "Select"}</span>
        <span className="font-sans text-xs font-semibold text-[#ea580c]">
          Select
        </span>
      </button>

      {/* Material 3 Time Picker Dialog */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        closedby="any"
        onClose={handleClose}
        className="m-auto w-80 max-w-[calc(100vw-2rem)] rounded-[28px] border border-[#e4e4e7] bg-white p-6 text-[#111111] shadow-[0_24px_60px_rgba(0,0,0,0.3)] backdrop:bg-black/50 backdrop:backdrop-blur-xs open:flex open:flex-col open:items-center"
      >
        <h1
          id={titleId}
          className="mb-3 self-start text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717a]"
        >
          {label}
        </h1>

        {/* Header Display Selector + AM/PM Toggle */}
        <div className="mb-5 flex w-full items-center justify-center gap-2.5">
          <div className="flex items-center gap-1.5 font-mono text-3xl font-semibold">
            <button
              type="button"
              onClick={() => setView("hours")}
              aria-label="Select hours"
              className={`cursor-pointer rounded-xl px-3 py-1.5 transition-colors ${
                view === "hours"
                  ? "bg-orange-100 text-[#ea580c]"
                  : "bg-[#f4f4f5] text-[#3f3f46] hover:bg-[#e4e4e7]"
              }`}
            >
              {String(displayHour12).padStart(2, "0")}
            </button>
            <span className="text-[#71717a]" aria-hidden="true">:</span>
            <button
              type="button"
              onClick={() => setView("minutes")}
              aria-label="Select minutes"
              className={`cursor-pointer rounded-xl px-3 py-1.5 transition-colors ${
                view === "minutes"
                  ? "bg-orange-100 text-[#ea580c]"
                  : "bg-[#f4f4f5] text-[#3f3f46] hover:bg-[#e4e4e7]"
              }`}
            >
              {String(minutes).padStart(2, "0")}
            </button>
          </div>

          <div
            role="group"
            aria-label="Select AM or PM"
            className="flex flex-col overflow-hidden rounded-xl border border-[#e4e4e7] bg-[#f4f4f5] text-xs font-bold"
          >
            <button
              type="button"
              aria-pressed={!isPM}
              onClick={() => handleMeridiemChange(false)}
              className={`cursor-pointer px-2.5 py-1.5 transition-colors ${
                !isPM
                  ? "bg-[#f97316] text-white"
                  : "text-[#3f3f46] hover:bg-[#e4e4e7]"
              }`}
            >
              AM
            </button>
            <button
              type="button"
              aria-pressed={isPM}
              onClick={() => handleMeridiemChange(true)}
              className={`cursor-pointer px-2.5 py-1.5 transition-colors ${
                isPM
                  ? "bg-[#f97316] text-white"
                  : "text-[#3f3f46] hover:bg-[#e4e4e7]"
              }`}
            >
              PM
            </button>
          </div>
        </div>

        {/* Circular Clock Face Canvas */}
        <div className="relative flex h-52 w-52 select-none items-center justify-center rounded-full bg-[#f4f4f5]">
          <div className="z-10 h-2.5 w-2.5 rounded-full bg-[#f97316]" />
          <div
            className="absolute bottom-1/2 left-[calc(50%-1px)] w-0.5 origin-bottom bg-[#f97316]/80 transition-transform duration-200"
            style={{
              height: "76px",
              transform: `rotate(${view === "hours" ? (hours % 12) * 30 : minutes * 6}deg)`,
            }}
          />

          {view === "hours"
            ? hoursArray.map((num, i) => {
                const isSelected = displayHour12 === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleSelectNumber(num)}
                    style={getPositionStyles(i, 12)}
                    className={`absolute flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-sm font-semibold transition-all duration-150 ${
                      isSelected
                        ? "z-20 scale-110 bg-[#f97316] text-white shadow-md"
                        : "text-[#111111] hover:bg-orange-100"
                    }`}
                  >
                    {num}
                  </button>
                );
              })
            : minutesArray.map((num, i) => {
                const isSelected = minutes === num;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleSelectNumber(num)}
                    style={getPositionStyles(i, 12)}
                    className={`absolute flex h-9 w-9 cursor-pointer items-center justify-center rounded-full font-mono text-xs font-semibold transition-all duration-150 ${
                      isSelected
                        ? "z-20 scale-110 bg-[#f97316] text-white shadow-md"
                        : "text-[#111111] hover:bg-orange-100"
                    }`}
                  >
                    {String(num).padStart(2, "0")}
                  </button>
                );
              })}
        </div>

        <div className="mt-5 flex w-full items-center justify-between text-xs text-[#71717a]">
          <span>
            Selecting <strong className="capitalize text-[#ea580c]">{view}</strong> ·{" "}
            <strong className="text-[#111111]">{isPM ? "PM" : "AM"}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              if (!parsed) {
                onChange(formatTime24(hours, minutes));
              }
              setIsOpen(false);
            }}
            className="cursor-pointer rounded-full bg-[#111111] px-4 py-1.5 font-semibold text-white transition hover:bg-[#27272a]"
          >
            Done
          </button>
        </div>
      </dialog>
    </div>
  );
}
