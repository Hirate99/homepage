Which of these two lines will Lean accept?

```lean
example (n : Nat) : n + 0 = n := by rfl
example (n : Nat) : 0 + n = n := by rfl
```

Only the first. Yet if you change the second equation to `0 + 37 = 37`, the very same proof works again.

Both equations are true. Why does Lean treat them differently? A familiar TypeScript error offers a clue.

## A proposition as a type

```typescript
function foo(x: number): string {
  return x + 1;
}
```

You promised a string and handed back a number. The compiler can reject the function without ever calling it.

How specific can the requirement to the right of the colon get? A more expressive type system could ask for a natural number, or even require the number to be even. Could it ask for a proof that there are infinitely many primes?

Lean can express that requirement. The notation `P : Prop` says that `P` is a proposition, and `p : P` says that `p` is a proof of it.

> A proposition can serve as a type. A proof is a value of that type. Checking whether a proposed proof establishes the intended proposition becomes a matter of checking its type.

This is the idea behind the [Curry–Howard correspondence](https://lean-lang.org/theorem_proving_in_lean4/Propositions-and-Proofs/). Suppose the proposition `C` expresses the Riemann hypothesis precisely. Proving it would amount to constructing a value of type `C`. Finding such a value is still the hard part.

## A deduction in one function

Suppose `P` implies `Q`, and `Q` implies `R`. Given a proof of `P`, how would you obtain a proof of `R`?

In TypeScript, the function signature all but spells out the answer.

```typescript
function trans<P, Q, R>(
  f: (proofOfP: P) => Q,
  g: (proofOfQ: Q) => R,
): (p: P) => R {
  return (p) => g(f(p));
}
```

Here's the entire Lean proof. Look at the last line.

```lean
theorem trans_example (P Q R : Prop)
    (f : P → Q) (g : Q → R) : P → R :=
  fun p => g (f p)
```

Read it from the inside out. Since `p` proves `P`, the expression `f p` proves `Q`. Hand that new evidence to `g` and you get `g (f p)`, a proof of `R`. The whole function takes any proof of `P` and returns a proof of `R`. That's exactly what `P → R` means.

The arc labeled `g ∘ f` on the cover represents the two legs of the journey below it. Other logical symbols also describe what evidence a proof must supply.

| Logic      | Evidence to supply                                               |
| ---------- | ---------------------------------------------------------------- |
| `P ∧ Q`    | Two proofs, one of `P` and one of `Q`                            |
| `P ∨ Q`    | A choice of side and a proof of that side                        |
| `False`    | No such evidence can be constructed in a consistent system       |
| `¬ P`      | A function taking a proof of `P` to a contradiction, `P → False` |
| `∀ x, P x` | A function returning a proof of `P x` for any input `x`          |
| `∃ x, P x` | A particular `x` together with a proof of `P x`                  |

Notice what happens in the last two rows. Change the input and the required evidence changes with it.

## Which side gets the zero?

Giving the first proof a name makes it reusable.

```lean
theorem add_zero_example (n : Nat) :
    n + 0 = n := by
  rfl
```

The type of `add_zero_example 2` is `2 + 0 = 2`, while the type of `add_zero_example 100` is `100 + 0 = 100`. In Lean’s [dependent type theory](https://lean-lang.org/theorem_proving_in_lean4/Dependent-Type-Theory/), the return type of a function can depend on the value you pass in. One such function proves the claim for every natural number.

How do three letters manage that? `rfl` stands for reflexivity. If both sides of an equation reduce by definition to the same expression, reflexivity is enough.

Lean defines [addition on natural numbers](https://lean-lang.org/theorem_proving_in_lean4/Induction-and-Recursion/) by recursion on the **second argument**. Here are the two computational rules.

```text
a + 0       ↦  a
a + succ b  ↦  succ (a + b)
```

`succ` means the next natural number. In `n + 0`, the second argument is plainly zero, so the first rule applies. With `0 + n`, Lean can’t pick a rule yet. Is `n` zero or the successor of another number?

Swap the operands, then replace the variable with 3. Watch where the computation stalls.

```addition

```

The point where computation stops suggests a way to prove `0 + n = n` by induction.

```lean
theorem zero_add_example (n : Nat) :
    0 + n = n := by
  induction n with
  | zero => rfl
  | succ n ih =>
      exact congrArg Nat.succ ih
```

When `n` is zero, `0 + 0 = 0` follows by computation. The next step is to use the induction hypothesis `ih : 0 + n = n` to prove `0 + succ n = succ n`.

The second rule reduces the left side to `succ (0 + n)`. Meanwhile `congrArg Nat.succ ih` applies the successor function to both sides of the induction hypothesis, yielding `succ (0 + n) = succ n`. This matches the goal exactly.

The code covers zero and the step from any number to its successor. That's how a finite proof covers infinitely many natural numbers.

## Who checks the automation?

Consider a simple algebra problem. Lean’s mathematics library, Mathlib, has a tool for expanding a square.

```lean
import Mathlib

example (a b : ℝ) :
    (a + b)^2 = a^2 + 2*a*b + b^2 := by
  ring
```

[`ring`](https://leanprover-community.github.io/mathematics_in_lean/C02_Basics.html) is a tactic, a little program that builds a proof for you. What if it has a bug?

Follow [a declaration through Lean](https://lean-lang.org/doc/reference/latest/Elaboration-and-Compilation/) to see who does what.

1. The **parser** reads the theorem statement and proof script and identifies their grammatical structure.
2. The **elaborator** fills in omitted arguments, infers types and runs tactics to turn the script into a complete proof term.
3. The **kernel** checks whether that term has the type required by the theorem, following the rules of the underlying type theory.

Here are a few tactics from Lean and Mathlib, organized by the kind of goal you have.

| Tactic                                                                                                   | When to use it                                                 |
| -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `rfl`                                                                                                    | Both sides of an equation reduce to the same term              |
| `simp`                                                                                                   | Rewrite a goal using simplification rules                      |
| `induction`                                                                                              | Break a proof into base and inductive cases                    |
| `ring`                                                                                                   | Prove a polynomial identity                                    |
| [`linarith`](https://leanprover-community.github.io/mathlib4_docs/Mathlib/Tactic/Linarith/Frontend.html) | Draw a conclusion from linear equations and inequalities       |
| [`omega`](https://lean-lang.org/doc/reference/latest/Tactic-Proofs/Tactic-Reference/)                    | Reason about linear arithmetic on integers and natural numbers |
| [`aesop`](https://github.com/leanprover-community/aesop)                                                 | Search for a proof by combining rules                          |

Each tool takes a different route. If the resulting term has the wrong type, a correctly functioning kernel will reject it.

## Is passing the check enough?

A TypeScript programmer might have spotted a couple of shortcuts.

```typescript
function cast<T>(): T {
  return undefined as any;
}

function loop<T>(): T {
  return loop<T>();
}
```

The first bypasses the check. The second never delivers a result. If either trick worked with an arbitrary proposition in place of `T`, even `1 = 2` would slip through.

Lean puts constraints on [recursive definitions](https://lean-lang.org/doc/reference/latest/Definitions/Recursive-Definitions/). Ordinary recursion requires a termination argument. Mathematical reasoning can't rely on `unsafe` implementations. Ordinary `partial` functions may appear in propositions, but the kernel won't unfold them and their return type must already be inhabited. An infinite loop can't conjure up evidence from nothing.

Sometimes, halfway through a proof, you really do want to skip the hard part for a moment. Lean gives you `sorry`.

```lean
theorem unfinished : 1 = 2 := by
  sorry

#print axioms unfinished
```

By default Lean warns you and lets you continue. The last line lists `sorryAx`, an axiom powerful enough to prove anything.

There's an even more direct route.

```lean
axiom assumed : 1 = 2
theorem borrowed : 1 = 2 := assumed

#print axioms borrowed
```

There isn’t a single `sorry` in `borrowed`, yet the dependency check lists `assumed`. The conclusion is already one of the premises.

To evaluate a claimed proof of the Riemann hypothesis, first read the exact theorem statement, then run [`#print axioms`](https://lean-lang.org/doc/reference/latest/Axioms/) to see which assumptions the proof relies on. A text search for `sorry` would miss the second example entirely.

## How reliable is the check?

Imagine someone translated “all natural numbers” as “all natural numbers below a million.” Even a flawless proof would leave the original question open. **Formalization starts with getting the question right.**

The result also depends on the choice of axioms, the consistency of the theory and the correctness of the kernel’s implementation. The hardware and software that must work correctly for the check to be reliable form the trusted computing base, or TCB.

A small kernel makes it easier for someone else to build a second checker. Lean can export declarations for [independently implemented kernels](https://lean-lang.org/doc/reference/latest/External-Kernels/) to verify. This reduces the risk of a bug in one implementation. Someone still has to go back and check what happened to “all.”

## Why ask AI to find proofs?

Consider `0 + n = n` again. Checking whether `congrArg Nat.succ ih` fills the gap takes a comparison of its type with the goal. Finding the proof from scratch requires two insights. Induction breaks the problem into cases, and applying the successor function solves the second case.

In a sufficiently rich formal system, no algorithm can always decide in finite time whether an arbitrary statement is provable. [Gödel’s first incompleteness theorem](https://plato.stanford.edu/entries/goedel-incompleteness/) also establishes that any consistent, effectively axiomatized system strong enough for basic arithmetic has arithmetic statements it can neither prove nor refute.

A language model can use Lean’s feedback to guide its search. If the model tries `rfl` on `0 + n = n`, Lean reports that the two sides aren’t definitionally equal. The model can then try induction on `n` and handle the zero and successor cases separately.

Readers can verify the result independently without retracing every failed attempt. They can read the exact theorem statement, inspect its axiom dependencies and run the final proof through Lean.
