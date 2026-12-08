import { expect, test } from 'claude-code/testing'

test('"pm:" rewrites the prompt on its way in', async ($, on) => {
  on('model.complete', () => ({
    value: {
      isAnswered: true,
      text: 'Better prompt',
      usage: { input_tokens: 1, output_tokens: 1 },
    },
  }) as never)
  const seen: string[] = []
  on('prompt.submit', (_, e) => {
    seen.push(e.text)
    return { text: e.text }
  })

  const typed = (text: string) => ({ text, wait: false }) as never
  await $.prompt.submit(typed('pm: fix teh thing'))
  await $.prompt.submit(typed('plain message'))

  expect(seen).toEqual(['Better prompt', 'plain message'])
})
