export type Previous = string | null

declare module 'claude-code' {
  interface PluginState {
    'prompt-master': { isBusy: boolean; previous: Previous }
  }
}
