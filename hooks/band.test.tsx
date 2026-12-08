import { expect, test } from 'claude-code/testing'

for (const surface of ['terminal', 'desktop'] as const) {
  test(`the Prompt Master button draws on ${surface}`, async $ => {
    const ui = await $.ui.mount({
      plugin: 'prompt-master',
      surface,
      component: 'AbovePrompt',
      props: {
        hasSurvey: false,
        isCollapsed: false,
        isWorking: false,
        maxRows: 10,
        bodyColumns: 80,
        scroll: { offset: 0, bodyRows: 9 },
        view: {},
      },
    })
    expect(await ui.find({ key: 'master' })).toBeDefined()
    await ui.unmount()
  })
}
