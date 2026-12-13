下面两行代码，哪一行能通过 Lean 的检查？

```lean
example (n : Nat) : n + 0 = n := by rfl
example (n : Nat) : 0 + n = n := by rfl
```

只有第一行。奇怪的是，第二行换成 `0 + 37 = 37`，同样的证明又能通过了。

两条等式都成立，Lean 为什么会区别对待它们？一条熟悉的 TypeScript 报错能帮忙解释这个问题。

## 如果命题也有类型

```typescript
function foo(x: number): string {
  return x + 1;
}
```

你答应返回一个字符串，交出来的却是数字。读到这里，编译器就有理由拒绝这段代码，根本不用调用一次 `foo`。

如果类型系统足够强，冒号右边的要求可以写得多具体？可以要求结果是一个自然数，也可以要求它是一个偶数。能不能更进一步，要求交出来的东西恰好能证明「存在无穷多个素数」？

在 Lean 里可以。把 `P` 看作一个命题，`P : Prop` 表示它属于命题这一类。写下 `p : P`，意思就是手里有一份叫作 `p` 的证据，足以证明 `P`。

> 命题可以看作类型，证明是这个类型的值。给定一份证明，检查它是否证明了目标命题，就成了一次类型检查。

这就是 [Curry–Howard 对应（柯里–霍华德对应）](https://lean-lang.org/theorem_proving_in_lean4/Propositions-and-Proofs/)的核心想法。假如把黎曼猜想准确地写成一个命题 `C`，证明它就可以表述为构造一个类型为 `C` 的值。难点依然在于怎样构造出这个值。

## 函数复合就是一次推理

假设从 `P` 可以推出 `Q`，从 `Q` 又可以推出 `R`。给你一份 `P` 的证明，怎么得到 `R` 的证明？

换成 TypeScript，答案几乎就写在函数签名里。

```typescript
function trans<P, Q, R>(
  f: (proofOfP: P) => Q,
  g: (proofOfQ: Q) => R,
): (p: P) => R {
  return (p) => g(f(p));
}
```

再看 Lean 里的完整证明。注意最后一行。

```lean
theorem trans_example (P Q R : Prop)
    (f : P → Q) (g : Q → R) : P → R :=
  fun p => g (f p)
```

从最里层往外读。`p` 证明了 `P`，所以 `f p` 证明了 `Q`。把这份新证据交给 `g`，得到的 `g (f p)` 就证明了 `R`。整个函数接受任意一份 `P` 的证明，交回一份 `R` 的证明。这恰好是 `P → R` 的含义。

封面上方那条弧线 `g ∘ f`，走的就是下面两段路。顺着这个思路，其他逻辑符号也可以读成对证据的要求。

| 逻辑写法   | 要交出什么证据                                  |
| ---------- | ----------------------------------------------- |
| `P ∧ Q`    | 两份证明，一份给 `P`，一份给 `Q`                |
| `P ∨ Q`    | 选定一边，给出那一边的证明                      |
| `False`    | 在一致的系统里，无从构造的证据                  |
| `¬ P`      | 一个从 `P` 的证明推出矛盾的函数，即 `P → False` |
| `∀ x, P x` | 输入任意 `x`，返回 `P x` 的证明                 |
| `∃ x, P x` | 给出一个具体的 `x`，再证明它满足 `P x`          |

最后两行尤其有意思。输入一变，要证明的东西也跟着变了。

## 零写在哪边，为什么要紧？

回到开头的第一行。把它取个名字，证明就可以反复使用。

```lean
theorem add_zero_example (n : Nat) :
    n + 0 = n := by
  rfl
```

`add_zero_example 2` 的类型是 `2 + 0 = 2`，`add_zero_example 100` 的类型则是 `100 + 0 = 100`。在 Lean 采用的[依赖类型论](https://lean-lang.org/theorem_proving_in_lean4/Dependent-Type-Theory/)中，函数的返回类型可以依赖输入的具体值。这里，一个函数就证明了对所有自然数都成立的命题。

只用三个字母就能完成证明，秘密在 `rfl`。它用的是等式的自反性。只要两边按定义算下去能得到同一个表达式，自反性就够了。

Lean 的[自然数加法](https://lean-lang.org/theorem_proving_in_lean4/Induction-and-Recursion/)按**第二个参数**递归。可以把计算规则写成两行。

```text
a + 0       ↦  a
a + succ b  ↦  succ (a + b)
```

`succ` 表示下一个自然数。算 `n + 0` 时，右边明明白白是零，直接套第一条。算 `0 + n` 时，连第一步都没法选。这个 `n` 到底是零，还是某个数的后继？

试着交换零的位置，再把未知数换成 3，看看哪一步会卡住。

```addition

```

要解决一般的 `0 + n = n`，可以把计算停下来的地方变成归纳证明的起点。

```lean
theorem zero_add_example (n : Nat) :
    0 + n = n := by
  induction n with
  | zero => rfl
  | succ n ih =>
      exact congrArg Nat.succ ih
```

当 `n` 是零时，`0 + 0 = 0` 可以直接算出来。接下来假设已有 `ih : 0 + n = n`，目标是证明 `0 + succ n = succ n`。

第二条计算规则把左边化为 `succ (0 + n)`。而 `congrArg Nat.succ ih` 做的事恰好是在归纳假设的等号两边同时取后继，得到 `succ (0 + n) = succ n`。两边对上了。

这段有限的代码覆盖了零，以及从每个数走到下一个数的那一步。它因此能覆盖无穷多个自然数。

## 谁来检查自动生成的证明？

换一道题。要展开一个完全平方，Lean 的数学库 Mathlib 里有现成的工具。

```lean
import Mathlib

example (a b : ℝ) :
    (a + b)^2 = a^2 + 2*a*b + b^2 := by
  ring
```

这里的 [`ring`](https://leanprover-community.github.io/mathematics_in_lean/C02_Basics.html) 是一种证明策略（tactic）。如果把它想成一个替你写证明的小程序，问题就来了。万一这个程序写错了呢？

沿着[一条声明在 Lean 里走过的路径](https://lean-lang.org/doc/reference/latest/Elaboration-and-Compilation/)，可以看到分工。

1. **解析器**读入定理的陈述和证明脚本，识别其中的语法结构。
2. **精化器**（elaborator）补全省略的参数、推断类型，并运行策略，把脚本变成一份完整的证明项（proof term）。
3. **内核**（kernel）根据类型论的规则，检查这份证明项是否具有定理所要求的类型。

下次遇到类似的问题，可以按目标挑选策略。表中也包括了 Mathlib 提供的工具。

| 策略                                                                                                     | 什么时候用                       |
| -------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `rfl`                                                                                                    | 等式两边按定义能化为同一项       |
| `simp`                                                                                                   | 用已有的化简规则改写目标         |
| `induction`                                                                                              | 把命题分成基础情况和归纳步骤     |
| `ring`                                                                                                   | 证明多项式恒等式                 |
| [`linarith`](https://leanprover-community.github.io/mathlib4_docs/Mathlib/Tactic/Linarith/Frontend.html) | 从线性等式和不等式推出结论       |
| [`omega`](https://lean-lang.org/doc/reference/latest/Tactic-Proofs/Tactic-Reference/)                    | 处理整数和自然数上的线性算术     |
| [`aesop`](https://github.com/leanprover-community/aesop)                                                 | 让程序尝试组合多条规则来寻找证明 |

这些工具寻找证据的办法各不相同。只要交回来的证明项类型不对，正常工作的内核就会拒绝它。

## 编译通过就算证明了吗？

TypeScript 程序员可能已经想到两条捷径。

```typescript
function cast<T>(): T {
  return undefined as any;
}

function loop<T>(): T {
  return loop<T>();
}
```

第一个函数绕过了检查，第二个函数始终交不出结果。倘若把这样的 `T` 换成任意命题，连 `1 = 2` 都能蒙混过关。

Lean 对[递归定义](https://lean-lang.org/doc/reference/latest/Definitions/Recursive-Definitions/)有相应的限制。常规递归需要说明为什么会终止。`unsafe` 实现不能进入数学推理。普通的 `partial` 函数可以出现在命题里，但内核不会展开它的实现，而且返回类型必须已有值可取。死循环造不出一份原本不存在的证据。

不过，写证明写到一半，有时确实想先跳过一个难点。Lean 为此留了 `sorry`。

```lean
theorem unfinished : 1 = 2 := by
  sorry

#print axioms unfinished
```

默认情况下，Lean 会发出警告，允许你继续。最后一行会列出 `sorryAx`。这个占位符给证明添了一条足以推出任意命题的公理。

还有一种更直接的写法。

```lean
axiom assumed : 1 = 2
theorem borrowed : 1 = 2 := assumed

#print axioms borrowed
```

这回 `borrowed` 里一个 `sorry` 也没有，检查结果却会列出 `assumed`。结论已经被悄悄塞进前提了。

检查一份声称证明了黎曼猜想的文件时，可以先读定理的完整陈述，再用 [`#print axioms`](https://lean-lang.org/doc/reference/latest/Axioms/) 查看证明依赖哪些假设。只在源文件里搜索 `sorry`，就会漏掉第二个例子。

## 检查结果有多可靠？

假设有人把「所有自然数」写成了「所有小于一百万的自然数」。即使证明毫无瑕疵，原来的问题也还在。**形式化的第一步，是把问题写对。**

检查结果还取决于所用的公理是否可接受、底层理论是否一致，以及内核是否正确实现了这套规则。验证过程必须依赖其正确性的软硬件，构成了可信计算基（TCB）。

把内核做小的好处是，可以请别人用另一套实现再算一遍。Lean 支持把声明导出，交给[独立实现的内核](https://lean-lang.org/doc/reference/latest/External-Kernels/)复核。这能降低单个实现出错的风险。至于一开始有没有把「所有」写成「一百万以内」，还得有人回去读题。

## 为什么让 AI 来找证明？

回头看 `0 + n = n`。检查 `congrArg Nat.succ ih` 是否正好填上缺口，只要把它的类型和目标对一遍。可面对一个空白的证明，得先想到归纳，再看出取后继正好能用上归纳假设。

在足够强的形式系统中，没有一种算法能保证对任意命题都在有限时间内判定它是否可证。[哥德尔第一不完备定理](https://plato.stanford.edu/entries/goedel-incompleteness/)还指出，任何一致、可有效公理化且足以表达基本算术的形式系统，都有它既无法证明也无法反驳的算术命题。

语言模型可以根据 Lean 的反馈调整搜索方向。比如，模型尝试用 `rfl` 证明 `0 + n = n` 时，Lean 会报告等式两边无法按定义化为同一项。模型可以接着尝试对 `n` 做归纳，再分别处理零和后继两种情况。

复核这份证明时，读者不必重走模型试过的每一条路。核对定理的陈述、检查公理依赖，再把最终的证明交给 Lean，就能独立验证结果。
