import { McpApp, Module, ConfigModule } from '@nitrostack/core';
import { CalculatorModule } from './modules/calculator/calculator.module.js';
import { RecommendModule } from './modules/recommend/recommend.module.js';
import { EvaluateModule } from './modules/evaluate/evaluate.module.js';
import { SystemHealthCheck } from './health/system.health.js';

/**
 * Root Application Module
 * 
 * This is the main module that bootstraps the MCP server.
 * It registers all feature modules and health checks.
 */
@McpApp({
  module: AppModule,
  server: {
    name: 'laptopfit-server',
    version: '1.0.0'
  },
  logging: {
    level: 'info'
  }
})
@Module({
  name: 'app',
  description: 'LaptopFit - Curriculum-matched laptop recommendations for engineering students',
  imports: [
    ConfigModule.forRoot(),
    CalculatorModule,
    RecommendModule,
    EvaluateModule
  ],
  providers: [
    // Health Checks
    SystemHealthCheck,
  ]
})
export class AppModule {}

