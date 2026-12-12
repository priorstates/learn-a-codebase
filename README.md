# Learn a new codebase with your AI

A space for [PriorStates Studio](https://priorstates.com/hub.html), the workspace you install to build, run and
improve software with your own AI. Open it in Studio and you get two reader apps that walk you through real exchange
code, made by asking an AI one question at a time:

- **Match Engine Code**: the matching engine of [dYdX v4-chain](https://github.com/dydxprotocol/v4-chain), in the
  order a trade passes through it. Six pages: Workflow, Margin, Liquidation, Insurance fund, Funding and Code. The
  pages explain each part with worked examples, and every function name on them opens the real code at that function.
- **RFQ Code**: RFQ orders in [0x Protocol](https://github.com/0xProject/protocol): a guide to an RFQ trade, from the
  maker's signed quote to the taker's fill, and the code behind each step.

The apps read the code from your own copy of each repository, live and read only. Nothing from those repositories is
copied here.

**Try it in your browser:** [code.try.priorstates.com](https://code.try.priorstates.com/), a recording of this space in a real Studio. Click any function name to read its code. Nothing to install, and nothing you do is saved.

**Slides:** [how this space was made in Studio, ask by ask](slides/learn-a-codebase.pdf) (16 pages, PDF).

## Open it in Studio

1. Install Studio from [priorstates.com](https://priorstates.com/hub.html) (free, for macOS, Windows and Linux).
2. Get the space and the code, side by side in one folder:

   ```
   mkdir exchange-code && cd exchange-code
   git clone https://github.com/priorstates/learn-a-codebase
   git clone https://github.com/dydxprotocol/v4-chain
   git clone https://github.com/0xProject/protocol 0x-protocol
   ```

3. In Studio, open **Spaces › ＋ Add a space**. Under **Keep it**, choose **In a folder**, enter the path of the
   `learn-a-codebase` folder, and click **Open as a space**.

The apps find the code next to the space's folder (or in `~/code`). If an app can't find it, it asks you for the
folder and remembers your answer.

## Make it yours

The apps are yours to change. Open an app's **Build** and ask, for example:

- "Add a page that explains deleveraging, with a worked example."
- "On the Margin page, use my own numbers: 10,000 USDC and 2 ETH."
- "Add a page for how orders are cancelled."

To study another codebase the same way, make a space for it, add its code folder, and ask for a reader:
"Create an app to show the code of the order matching", then ask one question at a time and get a page for each.

## About the code it reads

The pages were written against v4-chain at commit `25d984f` (2026-12-07) and 0x Protocol at `2c8e51e`. The apps find
functions by name, so they keep working as the code moves; if a page no longer matches, ask its Build to update it.

dYdX v4-chain and 0x Protocol belong to their authors and come under their own licenses. This repository holds only
the two apps and the space's layout.

## What's in here

| File | What it is |
|---|---|
| `studio-space.json` | The space: its name, groups and drawing |
| `studio-code.json` | The code repositories the space reads, and where they sit next to it |
| `code-map/main.json` | What the drawing shows of v4-chain: the chain itself, without the indexer service and the generated client libraries |
| `apps/match-engine-code/` | The matching-engine reader: its pages (`js/`), the code reader (`main.py`), click-through checks (`checks/`) |
| `apps/rfq-code/` | The RFQ reader, made the same way |
| `NOTES.md` | The space's notes |
| `slides/` | The slides: how the space was made, with real screenshots |

## License

The space and its two apps: Apache-2.0 (see `LICENSE`). The code they read belongs to its authors, under their own
licenses.
