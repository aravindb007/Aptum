import { Module } from '@nitrostack/core';
import { RecommendTools } from './recommend.tools.js';
import { RecommendResources } from './recommend.resources.js';
import { RecommendPrompts } from './recommend.prompts.js';
import { LaptopService } from '../../services/laptop.service.js';

@Module({
  name: 'recommend',
  description: 'Laptop recommendation engine based on curriculum and budget',
  controllers: [RecommendTools, RecommendResources, RecommendPrompts],
  providers: [LaptopService]
})
export class RecommendModule {}
