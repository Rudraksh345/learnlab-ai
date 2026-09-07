import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Gamepad2, Lightbulb, RotateCcw, Sparkles, Trophy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { MathText } from "@/components/MathText";

/* ---------------------------------- types --------------------------------- */

type Plot = (x: number) => number;

type OptionRound = {
  kind: "option";
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  feedback: string;
  plot?: { fns: { f: Plot; color: string; label: string }[]; xMin: number; xMax: number };
};

type SliderRound = {
  kind: "slider";
  prompt: string;
  hint: string;
  feedback: string;
  min: number;
  max: number;
  step: number;
  start: number;
  target: number;
  tolerance: number;
  readout: (v: number) => string;
  draw: (v: number) => { fns: { f: Plot; color: string; label: string }[]; xMin: number; xMax: number; area?: [number, number] };
};

type Round = OptionRound | SliderRound;

type Game = {
  id: string;
  title: string;
  tagline: string;
  howTo: string;
  summary: string;
  rounds: Round[];
};

/* --------------------------------- helpers -------------------------------- */

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const shuffleWithAnswer = (correct: string, others: string[]) => {
  const opts = [correct, ...others];
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = opts[i] as string;
    opts[i] = opts[j] as string;
    opts[j] = tmp;
  }
  return { options: opts, correctIndex: opts.indexOf(correct) };
};

/* ------------------------------ game templates ----------------------------- */

function derivativeGame(): Game {
  const rounds: OptionRound[] = Array.from({ length: 4 }).map(() => {
    const a = rnd(2, 6);
    const n = rnd(2, 4);
    const b = rnd(1, 5);
    const correct = `$${a * n}x^{${n - 1}} + ${b}$`;
    const wrong = [
      `$${a}x^{${n - 1}} + ${b}$`,
      `$${a * n}x^{${n}} + ${b}x$`,
      `$${a * n}x^{${n - 1}}$`,
    ];
    const { options, correctIndex } = shuffleWithAnswer(correct, wrong);
    return {
      kind: "option",
      prompt: `Differentiate $f(x) = ${a}x^{${n}} + ${b}x$`,
      options,
      correctIndex,
      hint: "Power rule: bring the power down, then reduce it by one. The derivative of $bx$ is $b$.",
      feedback: `$\\frac{d}{dx}(${a}x^{${n}}) = ${a * n}x^{${n - 1}}$ and $\\frac{d}{dx}(${b}x) = ${b}$.`,
      plot: {
        xMin: -2,
        xMax: 2,
        fns: [
          { f: (x) => a * Math.pow(x, n) + b * x, color: "--primary", label: "f(x)" },
          { f: (x) => a * n * Math.pow(x, n - 1) + b, color: "--success", label: "f'(x)" },
        ],
      },
    };
  });
  return {
    id: "derivatives",
    title: "Slope Hunter",
    tagline: "Match every function to its derivative",
    howTo: "Read the function, look at the two curves, and tap the correct derivative. Use a hint if you are stuck.",
    summary:
      "Differentiation measures the instantaneous rate of change. For $x^n$ the power rule gives $nx^{n-1}$, and the derivative curve is positive wherever the original curve rises.",
    rounds,
  };
}

function integralGame(): Game {
  const rounds: SliderRound[] = Array.from({ length: 3 }).map(() => {
    const m = rnd(1, 3);
    const targetArea = rnd(4, 18);
    const b = Math.sqrt((2 * targetArea) / m);
    return {
      kind: "slider",
      prompt: `Slide the upper limit $b$ so that $\\int_0^{b} ${m}x\\,dx$ equals $${targetArea}$`,
      hint: `$\\int_0^b ${m}x\\,dx = \\frac{${m}b^2}{2}$ — solve for $b$.`,
      feedback: `Exact answer: $b = \\sqrt{2\\cdot${targetArea}/${m}} \\approx ${b.toFixed(2)}$.`,
      min: 0,
      max: 6,
      step: 0.05,
      start: 1,
      target: b,
      tolerance: 0.18,
      readout: (v) => `b = ${v.toFixed(2)} → area = ${((m * v * v) / 2).toFixed(2)}`,
      draw: (v) => ({
        xMin: 0,
        xMax: 6,
        area: [0, v],
        fns: [{ f: (x) => m * x, color: "--primary", label: "f(x)" }],
      }),
    };
  });
  return {
    id: "integrals",
    title: "Area Architect",
    tagline: "Build the exact area under the curve",
    howTo: "Drag the slider to grow the shaded region until its area hits the target value.",
    summary:
      "A definite integral is the signed area under a curve. For $f(x)=mx$ the area from $0$ to $b$ is the triangle $\\frac{mb^2}{2}$ — which is exactly the antiderivative evaluated at the limits.",
    rounds,
  };
}

function matrixGame(): Game {
  const rounds: OptionRound[] = Array.from({ length: 4 }).map(() => {
    const [a, b, c, d] = [rnd(-3, 4), rnd(-3, 4), rnd(-3, 4), rnd(-3, 4)];
    const [x, y] = [rnd(-3, 4), rnd(-3, 4)];
    const r1 = a * x + b * y;
    const r2 = c * x + d * y;
    const correct = `$(${r1},\\ ${r2})$`;
    const { options, correctIndex } = shuffleWithAnswer(correct, [
      `$(${a * x + c * y},\\ ${b * x + d * y})$`,
      `$(${r1 + 1},\\ ${r2 - 1})$`,
      `$(${a * x},\\ ${d * y})$`,
    ]);
    return {
      kind: "option",
      prompt: `Apply $A=\\begin{bmatrix}${a} & ${b}\\\\ ${c} & ${d}\\end{bmatrix}$ to the vector $(${x}, ${y})$. What is $A\\mathbf{v}$?`,
      options,
      correctIndex,
      hint: "Row times column: first entry is (row 1) · (vector), second entry is (row 2) · (vector).",
      feedback: `$${a}\\cdot${x} + ${b}\\cdot${y} = ${r1}$ and $${c}\\cdot${x} + ${d}\\cdot${y} = ${r2}$. Determinant $= ${a * d - b * c}$.`,
    };
  });
  return {
    id: "matrices",
    title: "Matrix Transformer",
    tagline: "Send vectors through a 2×2 machine",
    howTo: "Multiply the matrix by the vector in your head (or on paper) and pick the transformed vector.",
    summary:
      "A matrix is a linear transformation. Each output entry is a dot product of a row with the vector, and the determinant tells you how areas are scaled (negative means orientation flips).",
    rounds,
  };
}

function vectorGame(): Game {
  const rounds: SliderRound[] = Array.from({ length: 3 }).map(() => {
    const mag = rnd(2, 5);
    const targetDeg = rnd(20, 160);
    const t = (targetDeg * Math.PI) / 180;
    return {
      kind: "slider",
      prompt: `Rotate the blue vector (length ${mag}) so its dot product with $\\mathbf{u}=(1,0)$ equals $${(mag * Math.cos(t)).toFixed(2)}$`,
      hint: "$\\mathbf{a}\\cdot\\mathbf{u} = |a||u|\\cos\\theta$ — so the dot product only depends on the angle.",
      feedback: `The angle is $\\theta \\approx ${targetDeg}^\\circ$, giving $\\cos\\theta \\approx ${Math.cos(t).toFixed(2)}$.`,
      min: 0,
      max: 180,
      step: 1,
      start: 90,
      target: targetDeg,
      tolerance: 5,
      readout: (v) =>
        `θ = ${v.toFixed(0)}° → a·u = ${(mag * Math.cos((v * Math.PI) / 180)).toFixed(2)}`,
      draw: (v) => {
        const th = (v * Math.PI) / 180;
        return {
          xMin: -6,
          xMax: 6,
          fns: [
            {
              f: (x) => (x >= 0 && x <= mag * Math.cos(th) + 0.001 ? (x * Math.tan(th)) : NaN),
              color: "--primary",
              label: "a",
            },
          ],
        };
      },
    };
  });
  return {
    id: "vectors",
    title: "Vector Aim",
    tagline: "Angle your vector to hit the target projection",
    howTo: "Rotate the vector with the slider until the live dot product matches the target.",
    summary:
      "The dot product $\\mathbf{a}\\cdot\\mathbf{b} = |a||b|\\cos\\theta$ measures alignment: maximum when parallel, zero when perpendicular, negative when they point apart.",
    rounds,
  };
}

function probabilityGame(): Game {
  const rounds: OptionRound[] = [
    (() => {
      const s = rnd(4, 10);
      const ways = 6 - Math.abs(7 - s);
      const correct = `$\\frac{${ways}}{36}$`;
      const { options, correctIndex } = shuffleWithAnswer(correct, [
        `$\\frac{${Math.max(1, ways - 1)}}{36}$`,
        `$\\frac{${ways}}{12}$`,
        `$\\frac{1}{6}$`,
      ]);
      return {
        kind: "option" as const,
        prompt: `Two fair dice are rolled. What is $P(\\text{sum} = ${s})$?`,
        options,
        correctIndex,
        hint: "Count ordered pairs out of the 36 equally likely outcomes.",
        feedback: `There are ${ways} ordered pairs summing to ${s}, so the probability is ${ways}/36.`,
      };
    })(),
    (() => {
      const n = rnd(2, 4);
      const correct = `$\\frac{1}{${2 ** n}}$`;
      const { options, correctIndex } = shuffleWithAnswer(correct, [
        `$\\frac{1}{${2 * n}}$`,
        `$\\frac{${n}}{${2 ** n}}$`,
        `$\\frac{1}{2}$`,
      ]);
      return {
        kind: "option" as const,
        prompt: `A fair coin is tossed ${n} times. What is $P(\\text{all heads})$?`,
        options,
        correctIndex,
        hint: "Independent events multiply.",
        feedback: `$(1/2)^{${n}} = 1/${2 ** n}$.`,
      };
    })(),
    (() => {
      const r = rnd(2, 5);
      const bl = rnd(3, 6);
      const correct = `$\\frac{${r}}{${r + bl}}$`;
      const { options, correctIndex } = shuffleWithAnswer(correct, [
        `$\\frac{${bl}}{${r + bl}}$`,
        `$\\frac{${r}}{${bl}}$`,
        `$\\frac{1}{${r + bl}}$`,
      ]);
      return {
        kind: "option" as const,
        prompt: `A bag holds ${r} red and ${bl} blue balls. One is drawn at random. $P(\\text{red})$?`,
        options,
        correctIndex,
        hint: "Favourable outcomes ÷ total outcomes.",
        feedback: `${r} red out of ${r + bl} total.`,
      };
    })(),
  ];
  return {
    id: "probability",
    title: "Chance Lab",
    tagline: "Count outcomes, win points",
    howTo: "Work out each probability and tap your answer. Hints tell you which counting rule applies.",
    summary:
      "Classical probability = favourable outcomes ÷ equally likely outcomes. Independent events multiply; mutually exclusive events add.",
    rounds,
  };
}

function limitGame(): Game {
  const rounds: OptionRound[] = Array.from({ length: 3 }).map(() => {
    const a = rnd(1, 5);
    const correct = `$${2 * a}$`;
    const { options, correctIndex } = shuffleWithAnswer(correct, [`$${a}$`, `$0$`, `undefined`]);
    return {
      kind: "option",
      prompt: `Evaluate $\\lim_{x\\to ${a}} \\frac{x^2 - ${a * a}}{x - ${a}}$`,
      options,
      correctIndex,
      hint: `Factor the numerator: $x^2 - ${a * a} = (x-${a})(x+${a})$.`,
      feedback: `Cancelling $(x-${a})$ leaves $x+${a}$, which tends to $${2 * a}$.`,
      plot: {
        xMin: a - 3,
        xMax: a + 3,
        fns: [{ f: (x) => x + a, color: "--primary", label: "x + a" }],
      },
    };
  });
  return {
    id: "limits",
    title: "Limit Approach",
    tagline: "Remove the hole, find the value",
    howTo: "Each limit looks like 0/0 — factor and cancel, then choose the value.",
    summary:
      "A $0/0$ form is indeterminate, not impossible: factor and cancel (or use L'Hôpital) to reveal the value the function approaches.",
    rounds,
  };
}

function transformGame(): Game {
  const rounds: SliderRound[] = Array.from({ length: 3 }).map(() => {
    const c = rnd(-3, 3);
    return {
      kind: "slider",
      prompt: `Shift the parabola $y=(x-c)^2$ so its vertex sits at $x = ${c}$`,
      hint: "In $y=(x-c)^2$ the graph moves right when $c$ is positive.",
      feedback: `$c = ${c}$ moves the vertex to $(${c}, 0)$ — a horizontal translation, not a stretch.`,
      min: -5,
      max: 5,
      step: 0.1,
      start: 0,
      target: c,
      tolerance: 0.2,
      readout: (v) => `c = ${v.toFixed(1)} → vertex at (${v.toFixed(1)}, 0)`,
      draw: (v) => ({
        xMin: -6,
        xMax: 6,
        fns: [
          { f: (x) => (x - v) * (x - v), color: "--primary", label: "y" },
          { f: (x) => (x - c) * (x - c), color: "--muted-foreground", label: "target" },
        ],
      }),
    };
  });
  return {
    id: "transformations",
    title: "Graph Shifter",
    tagline: "Line up the curve with its target",
    howTo: "Slide the parameter until your curve lands exactly on the faded target curve.",
    summary:
      "Replacing $x$ with $x-c$ translates a graph horizontally, adding a constant translates vertically, and multiplying stretches it.",
    rounds,
  };
}

function odeGame(): Game {
  const rounds: OptionRound[] = Array.from({ length: 3 }).map(() => {
    const k = rnd(2, 5);
    const correct = `$y = Ce^{${k}x}$`;
    const { options, correctIndex } = shuffleWithAnswer(correct, [
      `$y = Ce^{-${k}x}$`,
      `$y = ${k}x + C$`,
      `$y = C\\sin(${k}x)$`,
    ]);
    return {
      kind: "option",
      prompt: `Solve $\\frac{dy}{dx} = ${k}y$`,
      options,
      correctIndex,
      hint: "Separate variables: $\\frac{dy}{y} = k\\,dx$, then integrate both sides.",
      feedback: `$\\ln|y| = ${k}x + C_1 \\Rightarrow y = Ce^{${k}x}$ — exponential growth.`,
      plot: {
        xMin: -1,
        xMax: 1.5,
        fns: [{ f: (x) => Math.exp(k * x), color: "--primary", label: "y" }],
      },
    };
  });
  return {
    id: "differential-equations",
    title: "Growth Solver",
    tagline: "Pick the curve that satisfies the equation",
    howTo: "Separate the variables mentally and choose the family of solutions.",
    summary:
      "A separable first-order ODE splits into $dy/y = k\\,dx$; integrating gives the exponential family $y = Ce^{kx}$, with $C$ fixed by an initial condition.",
    rounds,
  };
}

function statsGame(): Game {
  const rounds: OptionRound[] = Array.from({ length: 3 }).map(() => {
    const xs = Array.from({ length: 5 }).map(() => rnd(1, 12));
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    const sorted = [...xs].sort((a, b) => a - b);
    const correct = `mean $= ${mean.toFixed(1)}$, median $= ${sorted[2]}$`;
    const { options, correctIndex } = shuffleWithAnswer(correct, [
      `mean $= ${sorted[2]}$, median $= ${mean.toFixed(1)}$`,
      `mean $= ${(mean + 1).toFixed(1)}$, median $= ${sorted[1]}$`,
      `mean $= ${(mean - 1).toFixed(1)}$, median $= ${sorted[3]}$`,
    ]);
    return {
      kind: "option",
      prompt: `For the data ${xs.join(", ")} — find the mean and median.`,
      options,
      correctIndex,
      hint: "Mean = sum ÷ count. Median = middle value after sorting.",
      feedback: `Sorted: ${sorted.join(", ")}. Sum $= ${xs.reduce((a, b) => a + b, 0)}$, so mean $= ${mean.toFixed(1)}$ and median $= ${sorted[2]}$.`,
    };
  });
  return {
    id: "statistics",
    title: "Data Detective",
    tagline: "Summarise the data set",
    howTo: "Compute the mean and median of the sample and choose the matching pair.",
    summary:
      "The mean uses every value (so outliers pull it), while the median is the middle order statistic and is robust to outliers.",
    rounds,
  };
}

function complexGame(): Game {
  const rounds: OptionRound[] = Array.from({ length: 3 }).map(() => {
    const [a, b, c, d] = [rnd(1, 5), rnd(1, 5), rnd(1, 5), rnd(1, 5)];
    const re = a * c - b * d;
    const im = a * d + b * c;
    const correct = `$${re} + ${im}i$`;
    const { options, correctIndex } = shuffleWithAnswer(correct, [
      `$${a * c + b * d} + ${im}i$`,
      `$${re} - ${im}i$`,
      `$${a * c} + ${b * d}i$`,
    ]);
    return {
      kind: "option",
      prompt: `Multiply $(${a} + ${b}i)(${c} + ${d}i)$`,
      options,
      correctIndex,
      hint: "Expand like binomials and remember $i^2 = -1$.",
      feedback: `Real part $= ${a}\\cdot${c} - ${b}\\cdot${d} = ${re}$, imaginary part $= ${a}\\cdot${d} + ${b}\\cdot${c} = ${im}$.`,
    };
  });
  return {
    id: "complex",
    title: "Complex Plane Duel",
    tagline: "Multiply on the Argand plane",
    howTo: "Expand the product, apply $i^2=-1$, and pick the result.",
    summary:
      "Multiplying complex numbers multiplies their moduli and adds their arguments — algebraically it is FOIL with $i^2 = -1$.",
    rounds,
  };
}

/* ------------------------------ topic detection ---------------------------- */

const LIBRARY: { keys: string[]; make: () => Game }[] = [
  { keys: ["deriv", "differentiat", "tangent", "slope", "rate of change", "maxima", "minima"], make: derivativeGame },
  { keys: ["integral", "integrat", "area under", "antideriv"], make: integralGame },
  { keys: ["matri", "determinant", "eigen", "linear algebra", "rank", "gauss"], make: matrixGame },
  { keys: ["vector", "dot product", "cross product", "gradient", "divergence", "curl"], make: vectorGame },
  { keys: ["probab", "random variable", "bayes", "distribution"], make: probabilityGame },
  { keys: ["limit", "continuity", "l'hop", "lhopital"], make: limitGame },
  { keys: ["transform", "graph", "shift", "translation", "parabola", "curve sketch"], make: transformGame },
  { keys: ["differential equation", "ode", "laplace", "separable", "growth", "decay"], make: odeGame },
  { keys: ["statistic", "mean", "median", "variance", "standard deviation", "regression"], make: statsGame },
  { keys: ["complex", "imaginary", "argand", "euler"], make: complexGame },
];

function pickGame(text: string): Game {
  const t = text.toLowerCase();
  let best: { score: number; make: () => Game } | null = null;
  for (const entry of LIBRARY) {
    const score = entry.keys.reduce((acc, k) => acc + (t.includes(k) ? k.length : 0), 0);
    if (score > 0 && (!best || score > best.score)) best = { score, make: entry.make };
  }
  return (best?.make ?? derivativeGame)();
}

/* --------------------------------- plotting -------------------------------- */

function Plotter({
  fns,
  xMin,
  xMax,
  area,
}: {
  fns: { f: Plot; color: string; label: string }[];
  xMin: number;
  xMax: number;
  area?: [number, number];
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const styles = getComputedStyle(canvas);
    const resolve = (c: string) =>
      c.startsWith("--") ? styles.getPropertyValue(c).trim() || "#6366f1" : c;
    const styles = getComputedStyle(canvas);
    const resolve = (c: string) =>
      c.startsWith("--") ? styles.getPropertyValue(c).trim() || "#6366f1" : c;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const samples = 240;
    let yMin = Infinity;
    let yMax = -Infinity;
    const data = fns.map((fn) => {
      const pts: [number, number][] = [];
      for (let i = 0; i <= samples; i++) {
        const x = xMin + ((xMax - xMin) * i) / samples;
        const y = fn.f(x);
        if (Number.isFinite(y)) {
          pts.push([x, y]);
          yMin = Math.min(yMin, y);
          yMax = Math.max(yMax, y);
        }
      }
      return pts;
    });
    if (!Number.isFinite(yMin) || !Number.isFinite(yMax) || yMin === yMax) {
      yMin = -1;
      yMax = 1;
    }
    const pad = (yMax - yMin) * 0.15;
    yMin -= pad;
    yMax += pad;

    const px = (x: number) => ((x - xMin) / (xMax - xMin)) * w;
    const py = (y: number) => h - ((y - yMin) / (yMax - yMin)) * h;

    ctx.strokeStyle = "rgba(120,120,140,0.18)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      const gx = (w * i) / 8;
      const gy = (h * i) / 8;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(120,120,140,0.5)";
    ctx.beginPath();
    ctx.moveTo(0, py(0));
    ctx.lineTo(w, py(0));
    ctx.moveTo(px(0), 0);
    ctx.lineTo(px(0), h);
    ctx.stroke();

    if (area) {
      const [a0, a1] = area;
      ctx.fillStyle = "rgba(99,102,241,0.22)";
      ctx.beginPath();
      ctx.moveTo(px(a0), py(0));
      for (let i = 0; i <= 60; i++) {
        const x = a0 + ((a1 - a0) * i) / 60;
        const y = fns[0]!.f(x);
        ctx.lineTo(px(x), py(Number.isFinite(y) ? y : 0));
      }
      ctx.lineTo(px(a1), py(0));
      ctx.closePath();
      ctx.fill();
    }

    data.forEach((pts, i) => {
      ctx.strokeStyle = resolve(fns[i]!.color);
      ctx.lineWidth = i === 0 ? 2.5 : 1.8;
      ctx.beginPath();
      pts.forEach(([x, y], k) => (k ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y))));
      ctx.stroke();
    });
  }, [fns, xMin, xMax, area]);

  return <canvas ref={ref} className="h-44 w-full rounded-xl bg-gradient-soft sm:h-56" />;
}

/* ---------------------------------- board ---------------------------------- */

export function ConceptGame({ context }: { context: string }) {
  const [seed, setSeed] = useState(0);
  const game = useMemo(() => pickGame(context), [context, seed]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [value, setValue] = useState<number>(0);
  const [locked, setLocked] = useState(false);
  const [correct, setCorrect] = useState(false);

  const round = game.rounds[index];
  const finished = index >= game.rounds.length || !round;

  useEffect(() => {
    if (round && round.kind === "slider") setValue(round.start);
  }, [round]);

  const reset = () => {
    setSeed((s) => s + 1);
    setIndex(0);
    setScore(0);
    setPicked(null);
    setLocked(false);
    setShowHint(false);
    setHintUsed(false);
  };

  const award = (ok: boolean) => {
    setCorrect(ok);
    setLocked(true);
    if (ok) setScore((s) => s + (hintUsed ? 5 : 10));
  };

  const next = () => {
    setIndex((i) => i + 1);
    setPicked(null);
    setLocked(false);
    setShowHint(false);
    setHintUsed(false);
  };

  const maxScore = game.rounds.length * 10;

  return (
    <Card className="overflow-hidden shadow-[var(--shadow-card)]">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="flex items-center gap-2 font-display text-base">
            <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-hero text-primary-foreground">
              <Gamepad2 className="size-4" />
            </span>
            🎮 {game.title}
          </CardTitle>
          <Badge variant="secondary" className="rounded-full">
            {score} pts
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{game.tagline}</p>
      </CardHeader>

      <CardContent className="space-y-4">
        {!finished && round && (
          <>
            <div className="flex items-center gap-3">
              <Progress value={(index / game.rounds.length) * 100} className="flex-1" />
              <span className="text-xs text-muted-foreground">
                Level {index + 1}/{game.rounds.length}
              </span>
            </div>

            <p className="rounded-xl bg-accent/50 p-3 text-xs text-accent-foreground">{game.howTo}</p>

            <p className="font-display text-sm leading-relaxed sm:text-base">
              <MathText>{round.prompt}</MathText>
            </p>

            {round.kind === "option" ? (
              <div className="space-y-3">
                {round.plot && <Plotter {...round.plot} />}
                <div className="grid gap-2 sm:grid-cols-2">
                  {round.options.map((opt, oi) => {
                    const isPicked = picked === oi;
                    const isRight = oi === round.correctIndex;
                    return (
                      <button
                        key={oi}
                        disabled={locked}
                        onClick={() => {
                          setPicked(oi);
                          award(oi === round.correctIndex);
                        }}
                        className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                          locked && isRight
                            ? "border-success bg-success/10"
                            : locked && isPicked
                              ? "border-destructive bg-destructive/10"
                              : locked
                                ? "opacity-60"
                                : "hover:border-primary hover:bg-accent/50"
                        }`}
                      >
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-semibold text-secondary-foreground">
                          {String.fromCharCode(65 + oi)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <MathText>{opt}</MathText>
                        </span>
                        {locked && isRight && <Check className="size-4 text-success" />}
                        {locked && isPicked && !isRight && <X className="size-4 text-destructive" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <Plotter {...round.draw(value)} />
                <Slider
                  value={[value]}
                  min={round.min}
                  max={round.max}
                  step={round.step}
                  onValueChange={([v]) => !locked && setValue(v ?? value)}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg bg-secondary px-3 py-1 font-mono text-xs text-secondary-foreground">
                    {round.readout(value)}
                  </span>
                  <Button
                    size="sm"
                    disabled={locked}
                    onClick={() => award(Math.abs(value - round.target) <= round.tolerance)}
                  >
                    Lock it in
                  </Button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowHint(true);
                  setHintUsed(true);
                }}
              >
                <Lightbulb className="size-4" /> Hint
              </Button>
              {locked && (
                <Button size="sm" variant="secondary" onClick={next}>
                  {index === game.rounds.length - 1 ? "Finish" : "Next level"}
                </Button>
              )}
            </div>

            {showHint && (
              <p className="animate-in fade-in rounded-xl bg-muted p-3 text-sm">
                <MathText>{round.hint}</MathText>
              </p>
            )}

            {locked && (
              <p
                className={`animate-in fade-in slide-in-from-bottom-1 rounded-xl p-3 text-sm ${
                  correct ? "bg-success/10" : "bg-destructive/10"
                }`}
              >
                <strong>{correct ? "Correct! " : "Not quite. "}</strong>
                <MathText>{round.feedback}</MathText>
              </p>
            )}
          </>
        )}

        {finished && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-hero text-primary-foreground">
              <Trophy className="size-6" />
            </div>
            <p className="font-display text-lg font-semibold">
              {score} / {maxScore} points
            </p>
            <p className="rounded-xl bg-accent/60 p-4 text-left text-sm text-accent-foreground">
              <span className="mb-1 flex items-center gap-2 font-semibold">
                <Sparkles className="size-4" /> What you just learned
              </span>
              <MathText>{game.summary}</MathText>
            </p>
            <Button variant="secondary" onClick={reset} className="rounded-full">
              <RotateCcw className="size-4" /> Play again
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
