import { atom, read, update } from 'claude-code'
import type { EngineInterface as Engine, Register } from 'claude-code'

const isBusy = atom({ plugin: 'prompt-master', key: 'isBusy' } as const, false)
const previous = atom({ plugin: 'prompt-master', key: 'previous' } as const, null)

const PM_PREFIX = /^\s*pm:\s*/i

const SYSTEM = `You are Prompt Master. You rewrite a person's rough, quickly typed request to an AI coding and work assistant (Claude Code) into a clear, complete prompt that gets a great result on the first try.

Rules:
- Keep the person's intent, facts, names, numbers, file paths, links and constraints exactly. Never invent requirements, data or facts they did not give.
- Fix spelling and grammar, and resolve vague words into concrete asks when the meaning is clear.
- Structure it: the goal in one sentence first; then context; then specific requirements or steps as a short list; then constraints (what not to do); then what "done" looks like, or the output format they want.
- Where something essential is missing and cannot be inferred, add a short line asking the assistant to make a sensible default choice and state it, instead of asking questions.
- Write it in the first person, as the person talking to the assistant. Plain language, no hype, no headings for tiny requests. A one-line ask stays short.
- Never add rules, limits, approval steps or permissions the person did not state (for example "don't post without my approval" or "give me drafts first"). Add nothing they did not ask for.
- Reply with the rewritten prompt ONLY: no preamble, no quotes, no explanation.`

async function rewrite($: Engine, draft: string): Promise<{ ok: true; text: string } | { ok: false; reason: string }> {
  const r = await $.model.complete({
    model: 'sonnet',
    system: SYSTEM,
    prompt: `Rough prompt to rewrite:\n<<<\n${draft}\n>>>`,
    maxTokens: 2000,
    effort: 'low',
    timeoutMs: 60000,
  })
  if (!r.isAnswered) return { ok: false, reason: String(r.reason) }
  const text = r.text.trim()
  return text ? { ok: true, text } : { ok: false, reason: 'empty reply' }
}

async function master($: Engine, given: string | undefined): Promise<string> {
  if (await read($, isBusy)) return 'Prompt Master is already working.'
  const box = await $.prompt.read()
  const draft = (given ?? box.text).trim()
  if (!draft) {
    $.ui.toast('Type a rough prompt first, then press Prompt Master.')
    return 'Nothing to rewrite: the message box is empty.'
  }
  await update($, isBusy, () => true)
  $.ui.status('Prompt Master: rewriting...')
  try {
    const out = await rewrite($, draft)
    if (!out.ok) {
      $.ui.toast(`Prompt Master couldn't rewrite it (${out.reason}). Your draft is unchanged.`)
      return `Rewrite failed: ${out.reason}`
    }
    await update($, previous, () => draft)
    const filled = await $.prompt.fill({ text: out.text, mode: 'replace' })
    if (!filled.isFilled) {
      return `Improved prompt (copy it into the box):\n\n${out.text}`
    }
    $.ui.toast('Prompt improved. Review it, then press Enter to send.')
    return 'Your draft was rewritten in the message box. Review it, then send.'
  } finally {
    await update($, isBusy, () => false)
    $.ui.status(undefined)
  }
}

async function undo($: Engine): Promise<void> {
  const old = await read($, previous)
  if (old === null) return
  await $.prompt.fill({ text: old, mode: 'replace' })
  await update($, previous, () => null)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'prompt-master',
      description: 'Rewrite your rough draft (or the text after the command) into a clear, complete prompt',
    })
    return next(e)
  })

  on('command.run', { command: 'prompt-master' }, async ($, e) => {
    const given = e.args.trim()
    const text = await master($, given ? given : undefined)
    return { text, isTextDisplayOnly: true }
  })

  // Once a prompt is sent, the undo copy is stale.
  // "pm: <rough text>" rewrites the prompt on its way in. This works where the
  // button can't draw, such as a session viewed over Remote Control.
  on('prompt.submit', async ($, e, next) => {
    await update($, previous, () => null)
    const m = PM_PREFIX.exec(e.text)
    if (e.command || e.isMeta || !m) return next(e)
    const draft = e.text.slice(m[0].length).trim()
    if (!draft) return next(e)
    const out = await rewrite($, draft)
    if (!out.ok) {
      return next({ ...e, text: draft, context: [...(e.context ?? []), `Prompt Master could not rewrite this prompt (${out.reason}); it was sent as typed.`] })
    }
    return next({
      ...e,
      text: out.text,
      context: [...(e.context ?? []), `Prompt Master rewrote the user's "pm:" draft into the prompt above. Their original draft was:\n${draft}`],
    })
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const busy = await read($, isBusy)
    const old = await read($, previous)

    return (
      <Box>
        {busy ? (
          <Text dimColor>✨ Prompt Master is rewriting your draft…</Text>
        ) : (
          <Button key="master" label="✨ Prompt Master" onPress={() => void master($, undefined)} />
        )}
        {!busy && old !== null ? (
          <Button key="undo" label="Undo" onPress={() => void undo($)} />
        ) : null}
      </Box>
    )
  })
}
