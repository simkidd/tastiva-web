"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import css from "./FoodWheel.module.css";

type Food = {
  word: string;
  line: string;
  /** public/images/wheel/<image>.webp */
  image: string;
  size: [width: number, height: number];
  bg: string;
  ink: string;
  /** Shown height in pixels on a computer. */
  height: number;
  /** Tucked behind the plate, for a cutout that ends at the wrist. */
  low?: boolean;
};

const foods: Food[] = [
  {
    word: "Jollof",
    line: "Smoky, with grilled chicken and slaw.",
    image: "meals",
    size: [862, 642],
    bg: "#ffb800",
    ink: "#39242d",
    height: 331,
  },
  {
    word: "Mango",
    line: "Ripe and ready to eat.",
    image: "fresh",
    size: [594, 893],
    bg: "#16852b",
    ink: "#ffffff",
    height: 473,
    low: true,
  },
  {
    word: "Smoothie",
    line: "Strawberry, blueberry and yoghurt.",
    image: "sips",
    size: [470, 900],
    bg: "#8515a8",
    ink: "#ffffff",
    height: 428,
  },
  {
    word: "Pies",
    line: "Flaky and filled.",
    image: "bakes",
    size: [900, 567],
    bg: "#c4145a",
    ink: "#ffffff",
    height: 302,
  },
  {
    word: "Brownie",
    line: "Dense, dark and fudgy.",
    image: "treats",
    size: [830, 825],
    bg: "#ff9dc2",
    ink: "#39242d",
    height: 348,
  },
];

// Nine seats, 40 degrees apart. Only the top few are ever in view.
const SEATS = 9;
const ANGLE = 360 / SEATS;

type Wheel = { step: number; seats: (number | null)[] };

/** Puts `food` in the top seat and the next two foods in the seats after it. */
function place(seats: Wheel["seats"], step: number, food: number) {
  const next = [...seats];
  for (const ahead of [0, 1, 2])
    next[(step + ahead) % SEATS] = (food + ahead) % foods.length;
  return next;
}

const start: Wheel = {
  step: 0,
  seats: place([...Array(SEATS - 1).fill(null), foods.length - 1], 0, 0),
};

/** Homepage hero. `children` sits above it and shares its colour at the join. */
export function FoodWheel({ children }: { children?: ReactNode }) {
  const [{ step, seats }, setWheel] = useState(start);
  // The bar waits for this code, or on a slow phone it could fill unheard and
  // the wheel would never turn.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const current = seats[step % SEATS] ?? 0;
  const food = foods[current];

  const show = (next: number) =>
    setWheel((w) =>
      next === w.seats[w.step % SEATS]
        ? w
        : { step: w.step + 1, seats: place(w.seats, w.step + 1, next) },
    );

  return (
    <div style={{ "--bg": food.bg, "--ink": food.ink } as CSSProperties}>
      <div className={css.top}>
        {children}
        <div className={css.edge} />
      </div>
      <section className={css.hero} aria-label="Welcome">
        <div className={css.inner}>
          <h1 className="sr-only">A little taste of everything</h1>
          <div className={css.say}>
            <p className={css.kick} aria-hidden="true">
              A little taste of
            </p>
            <p key={`word-${step}`} className={css.word} aria-hidden="true">
              {[...food.word].map((letter, i) => (
                <span key={i} style={{ animationDelay: `${i * 40}ms` }}>
                  {letter}
                </span>
              ))}
            </p>
            <p key={`line-${step}`} className={css.line}>
              {food.line}
            </p>
            <Link href="/shop" className={`btn ${css.go}`}>
              See the menu
            </Link>
            <div className={css.dots}>
              {foods.map((f, i) => (
                <button
                  key={f.word}
                  type="button"
                  className={css.dot}
                  aria-label={`Show ${f.word}`}
                  aria-pressed={i === current}
                  onClick={() => show(i)}
                >
                  {/* The wheel turns when this bar has filled. */}
                  {ready && i === current && (
                    <span
                      className={css.progress}
                      onAnimationEnd={() => show((i + 1) % foods.length)}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className={css.spin} aria-hidden="true">
            <div
              className={css.turn}
              style={{ transform: `rotate(${-ANGLE * step}deg)` }}
            >
              {seats.map((index, seat) => {
                if (index === null) return null;
                const f = foods[index];
                return (
                  <div
                    key={seat}
                    className={`${css.seat} ${f.low ? css.low : ""} ${seat === step % SEATS ? css.on : ""}`}
                    style={
                      {
                        "--angle": `${seat * ANGLE}deg`,
                        "--height": `${f.height}px`,
                        "--sink": f.low ? "90px" : "-2px",
                      } as CSSProperties
                    }
                  >
                    <Image
                      key={f.image}
                      src={`/images/wheel/${f.image}.webp`}
                      alt=""
                      width={f.size[0]}
                      height={f.size[1]}
                      sizes="(max-width:767px) 270px, 480px"
                      loading="eager"
                      fetchPriority={seat === 0 ? "high" : "auto"}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
