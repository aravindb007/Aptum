import { Module } from '@nitrostack/core';
import { EvaluateTools } from './evaluate.tools.js';
import { EvaluateResources } from './evaluate.resources.js';
import { EvaluatePrompts } from './evaluate.prompts.js';
import { LaptopService } from '../../services/laptop.service.js';

@Module({
  name: 'evaluate',
  description: 'Laptop evaluation and curriculum requirements analysis',
  controllers: [EvaluateTools, EvaluateResources, EvaluatePrompts],
  providers: [LaptopService]
})
export class EvaluateModule {}
