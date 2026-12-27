---
name: ai-features
description: "Add AI features to a product safely and usefully: chat helpers with tools, answers from your own documents, summaries, and MCP servers. Covers prompt injection, what the AI may do on its own, permission, cost limits, checking quality before release, designing for wrong answers, and telling people it is an AI. Works with any model provider. Use when building or reviewing an assistant, agent, RAG search or MCP server, or when an AI feature is wrong, slow or expensive."
---

# AI features

Checked **2026-12-27** against OWASP's LLM Top 10 (2026) and its sheets on MCP and RAG, the MCP specification of
2026-07-28, and the tested example in [../tested-backend/SKILL.md](../tested-backend/SKILL.md) (`src/ai/assistant.ts`).
Model names, prices and limits change monthly: read the provider's own docs, never answer them from memory.

## 1. Is AI the right tool?

Use it for language and judgement: summarise, sort, draft, find. Use ordinary code for sums, prices, dates, permissions and
anything that must be the same each time. Start with one narrow job you can check, not "a chatbot".

## 2. The rule that keeps you safe

**Treat whatever the model says as text typed by a stranger.** It reads emails, reviews and web pages, and any of them can
contain instructions. There is no prompt that reliably prevents this. So limit what a fooled model can do:

| Rule | In the example |
|---|---|
| It acts with the signed-in person's rights, set by your code, never by the model | `ctx` is passed to each tool; the model can't choose the user |
| It reads by itself, but **a person confirms every change** | `effect: 'change'` returns a proposal. The button calls the normal, checked address |
| Tool inputs are checked like any other input | Strict schemas, unknown tools refused |
| Its text is shown as text | No HTML, no pictures, links only to your own hosts. A picture address can carry data out |
| It can't run for ever | Limits on steps, calls per step, tokens and result size |
| No secrets in the prompt | Assume people will read your prompt |

The dangerous mix is three things in one assistant: private data, text from strangers, and a way to send something out.
Remove one of the three.

## 3. Answers from your own documents (RAG)

- Check permission **when searching**, with the person's rights, in the database. Never "please don't mention" in the prompt.
- Store with each piece: which customer, who may read it, where it came from, when. Delete the pieces with the document.
- Show the source, and let people open it. If nothing fits, say "I couldn't find this" instead of guessing.
- Begin with ordinary full-text search. Add embeddings (`pgvector`) when a test shows that it misses things.

## 4. Quality: test before you ship

1. Collect 30 to 50 real questions with the answer you want, including ones it should refuse.
2. Run them on every change of prompt, model or tools. Compare with last time.
3. Check by code what code can check (right source? valid format? a forbidden action?). Use a model as judge only after you
   have compared it with your own judgement on 20 examples.
4. Pin the model version. A new version is a change like any other.
5. After launch: thumbs down with a reason, and read ten conversations a week (with consent, personal data removed).

## 5. Design for wrong answers

- Say what it can and can't do, with three example questions. An empty box helps nobody.
- Stream the text. Show what it is doing ("Looking at your bookings"). A stop button.
- Let people edit the result before it is used, and undo it after.
- Always a way to a person, without having to ask three times.
- Don't give it a human name and face that make people think it is one. In the EU, people
  [have to be told](https://usercentrics.com/knowledge-hub/eu-ai-act-high-risk-delay-article-50-transparency-consent/) they are
  talking to an AI (AI Act, article 50, since August 2026).

## 6. Cost and speed

- Limit per person per day, and a total per day with an alert. Someone will find your free AI.
- Small model for the easy step, large one only where your test set shows a difference. Repeat the same start of the prompt
  so the provider can cache it.
- Time limit, one retry, then a normal page that works without AI. The product must survive the provider being down.
- Log tokens, time and outcome per feature. Not the conversation, unless people agreed.

## 7. MCP servers

- The 2026-07-28 version has no session: no handshake and no `Mcp-Session-Id`, and `server/discover` is required. Older examples
  don't fit. Check which version your client speaks.
- **Read-only has to be enforced by the database user**, not by looking whether the query starts with `select`
  (that was bypassed: CVE-2026-61788).
- Few tools, narrow inputs, `additionalProperties: false`. Each person's own rights, never one shared admin key.
- Someone else's server: pin its version, read the tool descriptions (the model obeys them), and notice when they change.

## Not covered

Training or fine-tuning, voice, picture generation (`image-direction/`), comparing models.

## Related

`engineering/app-security`, `engineering/system-design`, `core-design/unslop` (the look of a chat screen).
