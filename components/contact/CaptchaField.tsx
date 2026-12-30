"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import { CircleCheck, Lock, RefreshCw, ShieldCheck } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";

const CODE_LENGTH = 6;
// Matching is case-sensitive, so only characters that stay recognisable when
// distorted are used: no 0/O, 1/I/l, 2/Z, 5/S, 6/G/b, and no c/C, k/K, v/V, w/W, x/X.
const UPPER = "ADEFHJMNPQRT";
const LOWER = "adefhnrt";
const DIGITS = "3478";
const CODE_CHARS = UPPER + LOWER + DIGITS;
const CODE_LIFETIME = 120;
const MAX_ATTEMPTS = 3;
const LOCK_SECONDS = 30;
const WIDTH = 240;
const HEIGHT = 72;
const SCALE = 2;
const INKS = ["#005655", "#003d3d", "#212b29", "#5e4914"];
const FONTS = ["Georgia, serif", "Arial, sans-serif", "'Courier New', monospace"];

export type CaptchaHandle = {
  /** Returns true when solved; otherwise shows an error and focuses the input. */
  validate: () => boolean;
  reset: () => void;
};

function randomIndex(length: number) {
  return crypto.getRandomValues(new Uint32Array(1))[0] % length;
}

/** Always contains at least one capital letter, one small letter and one digit. */
function createCode() {
  const chars = [UPPER, LOWER, DIGITS].map((set) => set[randomIndex(set.length)]);
  while (chars.length < CODE_LENGTH) {
    chars.splice(
      randomIndex(chars.length + 1),
      0,
      CODE_CHARS[randomIndex(CODE_CHARS.length)],
    );
  }
  // Shuffle, so the guaranteed characters have no fixed order.
  for (let index = chars.length - 1; index > 0; index -= 1) {
    const swap = randomIndex(index + 1);
    [chars[index], chars[swap]] = [chars[swap], chars[index]];
  }
  return chars.join("");
}

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function between(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function pick<T>(items: readonly T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function drawCurve(context: CanvasRenderingContext2D) {
  context.beginPath();
  context.moveTo(0, between(12, HEIGHT - 12));
  context.bezierCurveTo(
    WIDTH * 0.3,
    between(0, HEIGHT),
    WIDTH * 0.7,
    between(0, HEIGHT),
    WIDTH,
    between(12, HEIGHT - 12),
  );
  context.stroke();
}

function drawCode(canvas: HTMLCanvasElement, code: string) {
  const layer = document.createElement("canvas");
  layer.width = canvas.width;
  layer.height = canvas.height;
  const ink = layer.getContext("2d");
  const output = canvas.getContext("2d");
  if (!ink || !output) return;

  ink.scale(SCALE, SCALE);
  ink.textAlign = "center";
  ink.textBaseline = "middle";

  // Faint decoy characters behind the code.
  for (let index = 0; index < 22; index += 1) {
    ink.globalAlpha = 0.16;
    ink.fillStyle = pick(INKS);
    ink.font = `${between(12, 20)}px ${pick(FONTS)}`;
    ink.fillText(pick([...CODE_CHARS]), between(0, WIDTH), between(0, HEIGHT));
  }
  ink.globalAlpha = 1;

  const step = (WIDTH - 44) / code.length;
  [...code].forEach((character, index) => {
    ink.save();
    ink.translate(
      22 + step * (index + 0.5) + between(-2, 2),
      HEIGHT / 2 + between(-5, 5),
    );
    ink.rotate(between(-0.42, 0.42));
    ink.transform(1, 0, between(-0.28, 0.28), 1, 0, 0);
    ink.fillStyle = pick(INKS);
    ink.font = `bold ${between(35, 40)}px ${pick(FONTS)}`;
    ink.fillText(character, 0, 0);
    ink.restore();
  });

  // A thin cut through the letters breaks up their outlines.
  ink.globalCompositeOperation = "destination-out";
  ink.lineWidth = 1.2;
  drawCurve(ink);
  ink.globalCompositeOperation = "source-over";

  // Same colours as the letters, so the lines can't be filtered out by colour.
  for (let index = 0; index < 3; index += 1) {
    ink.strokeStyle = pick(INKS);
    ink.lineWidth = between(1, 1.7);
    drawCurve(ink);
  }

  for (let index = 0; index < 110; index += 1) {
    ink.fillStyle = pick(INKS);
    ink.globalAlpha = between(0.2, 0.6);
    ink.fillRect(between(0, WIDTH), between(0, HEIGHT), 1.2, 1.2);
  }

  // Bend the picture along both axes: columns up and down, then rows sideways.
  const bent = document.createElement("canvas");
  bent.width = canvas.width;
  bent.height = canvas.height;
  const bend = bent.getContext("2d");
  if (!bend) return;

  const columnPhase = between(0, Math.PI * 2);
  const columnWave = between(75, 115);
  const columnShift = between(6, 9);
  for (let x = 0; x < canvas.width; x += 1) {
    const shift = Math.sin((x / columnWave) * Math.PI + columnPhase) * columnShift;
    bend.drawImage(layer, x, 0, 1, canvas.height, x, shift, 1, canvas.height);
  }

  const rowPhase = between(0, Math.PI * 2);
  const rowWave = between(40, 60);
  const rowShift = between(3, 5);
  output.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y += 1) {
    const shift = Math.sin((y / rowWave) * Math.PI + rowPhase) * rowShift;
    output.drawImage(bent, 0, y, canvas.width, 1, shift, y, canvas.width, 1);
  }
}

const iconButtonClass =
  "inline-flex w-11 flex-1 items-center justify-center text-neutral-600 transition-colors hover:bg-teal-100 hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40";

export function CaptchaField({ ref }: { ref?: Ref<CaptchaHandle> }) {
  const id = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const checkboxRef = useRef<HTMLElement>(null);
  // Kept in a ref, never rendered: the code must not appear in the page markup.
  const codeRef = useRef("");
  // When the current code expires or, while locked, when the lock ends.
  const deadlineRef = useRef(0);
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"open" | "locked" | "verified">("open");
  const [confirmed, setConfirmed] = useState(false);
  const [failures, setFailures] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(CODE_LIFETIME);
  const [error, setError] = useState("");

  const verified = status === "verified";
  const locked = status === "locked";

  function renewCode() {
    codeRef.current = createCode();
    if (canvasRef.current) drawCode(canvasRef.current, codeRef.current);
    deadlineRef.current = Date.now() + CODE_LIFETIME * 1000;
    setAnswer("");
    setStatus("open");
    setSecondsLeft(CODE_LIFETIME);
  }

  const tick = useEffectEvent(() => {
    if (!confirmed || verified) return;
    const left = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
    setSecondsLeft(left);
    if (left > 0) return;

    if (locked) {
      setFailures(0);
      setError("");
    } else if (answer) {
      setError("That code expired. Enter the new one.");
    }
    renewCode();
  });

  useEffect(() => {
    const timer = window.setInterval(() => tick(), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useImperativeHandle(ref, () => ({
    validate() {
      if (!confirmed) {
        setError("Tick the box to confirm you are not a robot.");
        checkboxRef.current?.focus();
        return false;
      }
      if (verified) return true;
      if (!locked) {
        setError(`Enter all ${CODE_LENGTH} characters shown in the image.`);
      }
      inputRef.current?.focus();
      return false;
    },
    reset() {
      setConfirmed(false);
      setFailures(0);
      setError("");
      renewCode();
    },
  }));

  // Ticking opens the code challenge; unticking closes it and drops the answer.
  function handleConfirm(checked: boolean) {
    setConfirmed(checked);
    setError("");
    renewCode();
  }

  function handleChange(value: string) {
    if (status !== "open") return;
    const next = value.replace(/[^a-zA-Z0-9]/g, "").slice(0, CODE_LENGTH);

    if (next.length < CODE_LENGTH) {
      setAnswer(next);
      setError("");
      return;
    }

    if (next === codeRef.current) {
      setAnswer(next);
      setStatus("verified");
      setError("");
      return;
    }

    // One guess per code, and a pause after too many wrong guesses.
    const nextFailures = failures + 1;
    setFailures(nextFailures);
    renewCode();

    if (nextFailures >= MAX_ATTEMPTS) {
      setStatus("locked");
      deadlineRef.current = Date.now() + LOCK_SECONDS * 1000;
      setSecondsLeft(LOCK_SECONDS);
      setError(
        `Too many wrong codes. You can try again in ${LOCK_SECONDS} seconds.`,
      );
      return;
    }

    const remaining = MAX_ATTEMPTS - nextFailures;
    setError(
      `That code didn't match. ${remaining} ${remaining === 1 ? "try" : "tries"} left.`,
    );
  }

  return (
    <div
      className={`mt-4 rounded-md border bg-white p-3 transition-colors tablet:p-4 ${
        verified
          ? "border-success-600"
          : error
            ? "border-error-400"
            : "border-teal-200"
      }`}
    >
      <div className="flex min-h-8 items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-3 text-base font-medium text-neutral-900">
          <Checkbox
            ref={checkboxRef}
            checked={confirmed}
            onCheckedChange={handleConfirm}
            disabled={locked}
            aria-invalid={!confirmed && Boolean(error)}
            aria-describedby={`${id}-status`}
            className="size-6 border-neutral-500 bg-white [&_svg]:size-4!"
          />
          I am not a robot
        </label>
        {verified ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success-700">
            <CircleCheck className="size-4" aria-hidden="true" />
            Verified
          </span>
        ) : confirmed ? (
          <span
            className="text-sm whitespace-nowrap text-neutral-600 tabular-nums"
            aria-hidden="true"
          >
            <span className="hidden tablet:inline">
              {locked ? "Try again in " : "New code in "}
            </span>
            {formatTime(secondsLeft)}
          </span>
        ) : (
          <ShieldCheck className="size-6 text-primary" aria-hidden="true" />
        )}
      </div>

      {/* Stays mounted while closed so the canvas is ready to draw on. */}
      <div
        className={
          confirmed
            ? "mt-3 flex flex-wrap items-stretch gap-2 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
            : "hidden"
        }
      >
        <div className="flex w-full max-w-[284px] overflow-hidden rounded-md bg-gray-100">
          <div className="relative min-w-0 flex-1">
            <canvas
              ref={canvasRef}
              width={WIDTH * SCALE}
              height={HEIGHT * SCALE}
              className={`pointer-events-none block h-auto w-full select-none ${
                locked ? "invisible" : ""
              }`}
              role="img"
              aria-label="Verification code image. If you cannot see it, please call us instead."
            />
            {locked ? (
              <span className="absolute inset-0 flex items-center justify-center text-neutral-500">
                <Lock className="size-6" aria-hidden="true" />
              </span>
            ) : null}
          </div>
          <div className="flex border-l border-gray-200">
            <button
              type="button"
              onClick={() => {
                setError("");
                renewCode();
                inputRef.current?.focus();
              }}
              disabled={status !== "open"}
              className={iconButtonClass}
              aria-label="Get a new verification code"
              title="Get a new code"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <input
          ref={inputRef}
          id={id}
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={answer}
          readOnly={status !== "open"}
          onChange={(event) => handleChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-status`}
          aria-label="Enter the code shown in the image"
          placeholder="Enter the code"
          required={confirmed}
          className={`min-h-14 min-w-[200px] flex-1 rounded-md border-0 bg-gray-100 px-4 text-lg text-neutral-900 outline-none placeholder:tracking-normal placeholder:text-gray-500 focus:ring-2 focus:ring-primary/30 ${
            answer ? "font-medium tracking-[0.2em]" : ""
          } ${locked ? "cursor-not-allowed opacity-60" : ""}`}
        />
      </div>

      <p
        id={`${id}-status`}
        aria-live="polite"
        className={`text-sm ${confirmed || error ? "mt-2" : ""} ${
          error ? "font-medium text-error-600" : "text-neutral-600"
        }`}
      >
        {error ||
          (!confirmed
            ? null
            : verified
              ? "Thank you. You can send your message now."
              : `Type the ${CODE_LENGTH} characters exactly as shown. Capital and small letters matter.`)}
      </p>
    </div>
  );
}
