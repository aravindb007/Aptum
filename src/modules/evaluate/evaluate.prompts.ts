import { PromptDecorator as Prompt, ExecutionContext } from '@nitrostack/core';

/**
 * Evaluate Prompts
 * 
 * TODO: Add description
 */
export class EvaluatePrompts {
  @Prompt({
    name: 'evaluate-help',
    description: 'TODO: Add description',
  })
  async helpPrompt(args: Record<string, unknown>, context: ExecutionContext) {
    return [
      {
        role: 'user' as const,
        content: {
          type: 'text' as const,
          text: 'TODO: Add prompt content',
        },
      },
    ];
  }
}
