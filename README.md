# Prompt Master

Adds a **✨ Prompt Master** button above the message box. Type a rough prompt, click the button, and Prompt Master rewrites your draft into a clear, complete prompt right in the box. It states the goal, adds context, lists the requirements and constraints, and says what "done" looks like. It keeps every fact, name, path and link you typed. Review the result, then press Enter to send. **Undo** puts your original draft back.

You can also type `/prompt-master` to rewrite the current draft, or `/prompt-master <rough text>` to rewrite that text.

Where the button doesn't show, such as a session viewed over Remote Control, start your message with `pm:`. For example: `pm: fix the login bug and add a test`. Prompt Master rewrites it on the way in, and Claude answers the improved prompt.

The rewrite is one short model call (Sonnet, low effort). Nothing is sent to the assistant until you press Enter.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install prompt-master --marketplace brightorbitbooks/prompt-master
```

Answer `y` to add the marketplace, then choose the user scope so it loads in every session.

From a shell:

```
claude plugin install prompt-master --marketplace brightorbitbooks/prompt-master
```

In the Claude desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `brightorbitbooks/prompt-master`, then **Add plugin**.
