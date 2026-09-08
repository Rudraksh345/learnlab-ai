import { useMemo, useState } from "react";
import { LineChart, Sigma, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SimulationCard } from "@/components/SimulationCard";
import { MathText } from "@/components/MathText";
import type { Simulation } from "@/lib/study-types";

const PRESETS: { label: string; expression: string; note: string }[] = [
  { label: "Parabola", expression: "a*x*x + b*x + c", note: "Quadratic curve" },
  { label: "Sine wave", expression: "a*sin(b*x) + c", note: "Amplitude & frequency" },
  { label: "Exponential", expression: "a*exp(b*x) + c", note: "Growth / decay" },
  { label: "Damped wave", expression: "a*exp(-0.3*x)*sin(b*x) + c", note: "Damped oscillation" },
  { label: "Logarithm", expression: "a*log(abs(b*x)+1) + c", note: "Log curve" },
  { label: "Rational", expression: "a/(x*x + b) + c", note: "Peak / decay" },
];

const SHEET: { heading: string; items: { name: string; formula: string }[] }[] = [
  {
    heading: "Calculus",
    items: [
      { name: "Product rule", formula: "$(uv)' = u'v + uv'$" },
      { name: "Quotient rule", formula: "$\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}$" },
      { name: "Chain rule", formula: "$\\frac{d}{dx}f(g(x)) = f'(g(x))g'(x)$" },
      { name: "By parts", formula: "$\\int u\\,dv = uv - \\int v\\,du$" },
      { name: "Power integral", formula: "$\\int x^n dx = \\frac{x^{n+1}}{n+1} + C,\\ n \\neq -1$" },
    ],
  },
  {
    heading: "Matrices & Linear Algebra",
    items: [
      { name: "2x2 determinant", formula: "$\\det = ad - bc$" },
      { name: "Inverse (2x2)", formula: "$A^{-1} = \\frac{1}{ad-bc}\\begin{bmatrix} d & -b \\\\ -c & a\\end{bmatrix}$" },
      { name: "Eigenvalues", formula: "$\\det(A - \\lambda I) = 0$" },
      { name: "Rank-nullity", formula: "$\\operatorname{rank}(A) + \\operatorname{nullity}(A) = n$" },
    ],
  },
  {
    heading: "Vector Calculus",
    items: [
      { name: "Dot product", formula: "$\\vec a\\cdot\\vec b = |a||b|\\cos\\theta$" },
      { name: "Cross product", formula: "$|\\vec a\\times\\vec b| = |a||b|\\sin\\theta$" },
      { name: "Divergence", formula: "$\\nabla\\cdot\\vec F = \\partial_x F_1 + \\partial_y F_2 + \\partial_z F_3$" },
      { name: "Green's theorem", formula: "$\\oint_C (P\\,dx + Q\\,dy) = \\iint_R (Q_x - P_y)\\,dA$" },
    ],
  },
  {
    heading: "Transforms & Series",
    items: [
      { name: "Laplace", formula: "$\\mathcal{L}\\{f\\} = \\int_0^\\infty e^{-st}f(t)\\,dt$" },
      { name: "Laplace of $t^n$", formula: "$\\frac{n!}{s^{n+1}}$" },
      { name: "Fourier series", formula: "$f(x) = \\frac{a_0}{2} + \\sum (a_n\\cos nx + b_n\\sin nx)$" },
      { name: "Euler", formula: "$e^{i\\theta} = \\cos\\theta + i\\sin\\theta$" },
    ],
  },
  {
    heading: "Probability & Statistics",
    items: [
      { name: "Bayes", formula: "$P(A|B) = \\frac{P(B|A)P(A)}{P(B)}$" },
      { name: "Variance", formula: "$\\sigma^2 = E[X^2] - (E[X])^2$" },
      { name: "Binomial", formula: "$P(X=k) = \\binom{n}{k}p^k(1-p)^{n-k}$" },
      { name: "Normal pdf", formula: "$\\frac{1}{\\sigma\\sqrt{2\\pi}}e^{-(x-\\mu)^2/2\\sigma^2}$" },
    ],
  },
  {
    heading: "Numerical Methods",
    items: [
      { name: "Newton-Raphson", formula: "$x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}$" },
      { name: "Trapezoidal", formula: "$\\int_a^b f \\approx \\frac{h}{2}[f_0 + 2\\sum f_i + f_n]$" },
      { name: "Simpson's 1/3", formula: "$\\frac{h}{3}[f_0 + 4\\sum f_{odd} + 2\\sum f_{even} + f_n]$" },
    ],
  },
];

export function OfflineLab() {
  const [expression, setExpression] = useState("a*x*x + b*x + c");
  const [xMin, setXMin] = useState(-10);
  const [xMax, setXMax] = useState(10);

  const sim: Simulation = useMemo(
    () => ({
      available: true,
      mode: "graph",
      tangent: true,
      area: true,
      title: "Your graph lab",
      description:
        "Type any function of x with sliders a, b and c. Drag the point to read the slope (tangent) and the area under the curve.",
      expression,
      xMin,
      xMax,
      xLabel: "x",
      yLabel: "y",
      params: [
        { key: "a", label: "a", min: -5, max: 5, step: 0.1, default: 1 },
        { key: "b", label: "b", min: -5, max: 5, step: 0.1, default: 0 },
        { key: "c", label: "c", min: -5, max: 5, step: 0.1, default: 0 },
      ],
      animateParam: "b",
      insight: "Change a, b and c and watch how the shape, slope and area respond.",
    }),
    [expression, xMin, xMax],
  );

  return (
    <div className="space-y-6">
      <Card className="border-border/70 p-5 shadow-[var(--shadow-card)] sm:p-6">
        <p className="flex items-center gap-2 font-display text-lg font-semibold">
          <WifiOff className="size-4 text-primary" /> Free mode — works without AI credits
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          A full graphing lab and an engineering maths formula sheet, both built into the app. No AI
          needed, so these always work.
        </p>
      </Card>

      <Card className="shadow-[var(--shadow-card)]">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 font-display text-base">
            <LineChart className="size-4 text-primary" /> Graph lab
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            placeholder="a*x*x + b*x + c"
            className="rounded-xl font-mono text-sm"
          />
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <Button
                key={p.label}
                type="button"
                size="sm"
                variant="outline"
                className="rounded-full"
                onClick={() => setExpression(p.expression)}
              >
                {p.label}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <label className="text-xs text-muted-foreground">x from</label>
            <Input
              type="number"
              value={xMin}
              onChange={(e) => setXMin(Number(e.target.value))}
              className="h-9 w-24 rounded-xl"
            />
            <label className="text-xs text-muted-foreground">to</label>
            <Input
              type="number"
              value={xMax}
              onChange={(e) => setXMax(Number(e.target.value))}
              className="h-9 w-24 rounded-xl"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            You can use sin, cos, tan, exp, log, sqrt, abs, pow and the sliders a, b, c.
          </p>
        </CardContent>
      </Card>

      <SimulationCard sim={sim} />

      <Card className="shadow-[var(--shadow-card)]">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 font-display text-base">
            <Sigma className="size-4 text-primary" /> Engineering maths formula sheet
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {SHEET.map((section) => (
            <div key={section.heading}>
              <p className="mb-2 font-display text-sm font-semibold">{section.heading}</p>
              <ul className="space-y-2">
                {section.items.map((item) => (
                  <li
                    key={item.name}
                    className="flex flex-col gap-1 rounded-xl bg-muted p-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="font-medium">{item.name}</span>
                    <span className="text-muted-foreground">
                      <MathText>{item.formula}</MathText>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
