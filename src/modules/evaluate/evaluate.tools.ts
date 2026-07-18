import { ToolDecorator as Tool, Widget, z, ExecutionContext, Injectable } from '@nitrostack/core';
import { LaptopService } from '../../services/laptop.service.js';

@Injectable({ deps: [LaptopService] })
export class EvaluateTools {
  constructor(private laptopService: LaptopService) {}

  @Tool({
    name: 'evaluate_laptop',
    description: 'Evaluate if a student\'s current laptop is suitable for their remaining coursework. Returns suitability score, estimated lifespan, demanding courses, and upgrade recommendations.',
    inputSchema: z.object({
      university: z.string().describe('University name (e.g., "IIT Delhi")'),
      branch: z.string().describe('Engineering branch (e.g., "Mechanical Engineering")'),
      current_year: z.number().describe('Current academic year (1-4)'),
      cpu: z.string().describe('CPU model (e.g., "Intel i5", "Intel i7")'),
      ram_gb: z.number().describe('RAM in GB'),
      gpu: z.string().describe('GPU model (e.g., "GTX 1650", "Intel Iris Xe")'),
      storage_gb: z.number().describe('Storage in GB')
    }),
    examples: {
      request: {
        university: 'IIT Delhi',
        branch: 'Mechanical Engineering',
        current_year: 2,
        cpu: 'Intel i5',
        ram_gb: 8,
        gpu: 'GTX 1650',
        storage_gb: 512
      },
      response: {
        overall_suitability_score: 65,
        estimated_remaining_lifespan_years: 1.5,
        demanding_courses_ahead: ['CAD and Modeling', 'Finite Element Analysis'],
        recommended_upgrades: ['Increase RAM to 16GB', 'Consider external SSD for project files'],
        replacement_necessary: false,
        reasoning: 'Your laptop can handle most coursework but may struggle with heavy CAD simulations'
      }
    }
  })
  @Widget('upgrade-timeline')
  async evaluateLaptop(input: any, ctx: ExecutionContext) {
    ctx.logger.info('Evaluating laptop', {
      university: input.university,
      branch: input.branch,
      current_year: input.current_year,
      cpu: input.cpu,
      ram_gb: input.ram_gb,
      gpu: input.gpu,
      storage_gb: input.storage_gb
    });

    // Get curriculum data
    const curriculum = this.laptopService.getCurriculumByUniversityAndBranch(input.university, input.branch);
    
    if (!curriculum) {
      return {
        error: `Curriculum not found for ${input.university} - ${input.branch}`
      };
    }

    // Create a virtual laptop object from user input
    const userLaptop = {
      id: 'user-laptop',
      brand: 'User Device',
      model: `${input.cpu} / ${input.ram_gb}GB RAM / ${input.gpu}`,
      cpu: input.cpu,
      gpu: input.gpu,
      ram_gb: input.ram_gb,
      storage_gb: input.storage_gb,
      display: 'Unknown',
      battery_hours: 0,
      weight_kg: 0,
      price_inr: 0,
      release_year: 2020,
      imageUrl: ''
    };

    // Calculate suitability score
    const suitabilityScore = this.calculateSuitabilityScore(userLaptop, curriculum);
    
    // Estimate remaining lifespan
    const remainingYears = this.estimateRemainingLifespan(userLaptop, curriculum, input.current_year);
    
    // Identify demanding courses
    const demandingCourses = this.identifyDemandingCourses(userLaptop, curriculum);
    
    // Get upgrade recommendations
    const upgrades = this.getUpgradeRecommendations(userLaptop, curriculum);
    
    // Determine if replacement is necessary
    const replacementNecessary = suitabilityScore < 40 || remainingYears < 0.5;

    return {
      overall_suitability_score: Math.round(suitabilityScore),
      estimated_remaining_lifespan_years: Math.max(0, remainingYears),
      demanding_courses_ahead: demandingCourses,
      recommended_upgrades: upgrades,
      replacement_necessary: replacementNecessary,
      reasoning: this.generateReasoning(suitabilityScore, remainingYears, replacementNecessary, curriculum),
      curriculum_requirements: {
        cpu_intensity: curriculum.hardware_requirements.cpu_intensity,
        gpu_intensity: curriculum.hardware_requirements.gpu_intensity,
        required_ram_gb: curriculum.hardware_requirements.ram_gb,
        required_storage_gb: curriculum.hardware_requirements.storage_gb
      },
      your_specs: {
        cpu: input.cpu,
        ram_gb: input.ram_gb,
        gpu: input.gpu,
        storage_gb: input.storage_gb
      }
    };
  }

  @Tool({
    name: 'get_curriculum_requirements',
    description: 'Get detailed hardware requirements and software tools needed for a specific university curriculum.',
    inputSchema: z.object({
      university: z.string().describe('University name'),
      branch: z.string().describe('Engineering branch'),
      year: z.number().optional().describe('Academic year (optional)')
    }),
    examples: {
      request: {
        university: 'IIT Delhi',
        branch: 'Computer Science Engineering',
        year: 2
      },
      response: {
        university: 'IIT Delhi',
        branch: 'Computer Science Engineering',
        subjects: ['Data Structures', 'Algorithms', 'Database Management Systems'],
        software_tools: ['Python', 'Java', 'C++', 'SQL', 'Git'],
        hardware_requirements: {
          cpu_intensity: 'high',
          gpu_intensity: 'high',
          ram_gb: 16,
          storage_gb: 512
        },
        workload_summary: 'Heavy programming, ML model training, large dataset processing'
      }
    }
  })
  async getCurriculumRequirements(input: any, ctx: ExecutionContext) {
    ctx.logger.info('Getting curriculum requirements', {
      university: input.university,
      branch: input.branch,
      year: input.year
    });

    const curriculum = this.laptopService.getCurriculumByUniversityAndBranch(input.university, input.branch);
    
    if (!curriculum) {
      return {
        error: `Curriculum not found for ${input.university} - ${input.branch}`,
        available_universities: this.getAvailableUniversities()
      };
    }

    return {
      university: curriculum.university,
      branch: curriculum.branch,
      subjects: curriculum.subjects,
      software_tools: curriculum.software_tools,
      hardware_requirements: curriculum.hardware_requirements,
      workload_summary: curriculum.workload_summary,
      recommendations: this.getHardwareRecommendations(curriculum)
    };
  }

  private calculateSuitabilityScore(laptop: any, curriculum: any): number {
    let score = 50; // Base score

    // RAM evaluation
    if (laptop.ram_gb >= curriculum.hardware_requirements.ram_gb) {
      score += 20;
    } else if (laptop.ram_gb >= curriculum.hardware_requirements.ram_gb * 0.75) {
      score += 10;
    } else if (laptop.ram_gb >= curriculum.hardware_requirements.ram_gb * 0.5) {
      score += 5;
    } else {
      score -= 10;
    }

    // Storage evaluation
    if (laptop.storage_gb >= curriculum.hardware_requirements.storage_gb) {
      score += 15;
    } else if (laptop.storage_gb >= curriculum.hardware_requirements.storage_gb * 0.75) {
      score += 8;
    } else if (laptop.storage_gb >= curriculum.hardware_requirements.storage_gb * 0.5) {
      score += 3;
    } else {
      score -= 5;
    }

    // CPU evaluation
    if (curriculum.hardware_requirements.cpu_intensity === 'high') {
      if (laptop.cpu.includes('i7') || laptop.cpu.includes('i9') || laptop.cpu.includes('M2') || laptop.cpu.includes('M3')) {
        score += 15;
      } else if (laptop.cpu.includes('i5')) {
        score += 8;
      } else {
        score -= 5;
      }
    } else {
      score += 10;
    }

    // GPU evaluation
    if (curriculum.hardware_requirements.gpu_intensity === 'high') {
      if (laptop.gpu.includes('RTX') || laptop.gpu.includes('M2 GPU') || laptop.gpu.includes('M3 GPU')) {
        score += 15;
      } else if (laptop.gpu.includes('Iris Xe')) {
        score += 5;
      } else {
        score -= 10;
      }
    } else if (curriculum.hardware_requirements.gpu_intensity === 'medium') {
      if (laptop.gpu.includes('RTX') || laptop.gpu.includes('Iris Xe') || laptop.gpu.includes('M2 GPU') || laptop.gpu.includes('M3 GPU')) {
        score += 10;
      } else {
        score += 3;
      }
    } else {
      score += 8;
    }

    return Math.min(100, Math.max(0, score));
  }

  private estimateRemainingLifespan(laptop: any, curriculum: any, currentYear: number): number {
    const totalYears = 4;
    let remainingYears = totalYears - currentYear + 1;

    // Adjust based on specs
    if (laptop.ram_gb < curriculum.hardware_requirements.ram_gb) {
      remainingYears -= 0.5;
    }
    if (laptop.storage_gb < curriculum.hardware_requirements.storage_gb) {
      remainingYears -= 0.3;
    }

    // Bonus if specs exceed requirements
    if (laptop.ram_gb > curriculum.hardware_requirements.ram_gb * 1.5) {
      remainingYears += 0.5;
    }

    // Penalty for high GPU intensity if GPU is weak
    if (curriculum.hardware_requirements.gpu_intensity === 'high' && !laptop.gpu.includes('RTX') && !laptop.gpu.includes('M2 GPU') && !laptop.gpu.includes('M3 GPU')) {
      remainingYears -= 0.5;
    }

    return Math.max(0, Math.round(remainingYears * 10) / 10);
  }

  private identifyDemandingCourses(laptop: any, curriculum: any): string[] {
    const demandingCourses: string[] = [];

    // Check for CAD-heavy subjects
    if (curriculum.software_tools.some((tool: string) => tool.includes('CAD') || tool.includes('CATIA') || tool.includes('Solidworks'))) {
      if (laptop.ram_gb < 16 || (laptop.gpu.includes('Iris Xe') && curriculum.hardware_requirements.gpu_intensity === 'high')) {
        demandingCourses.push('CAD and Modeling');
      }
    }

    // Check for FEA/Simulation
    if (curriculum.software_tools.some((tool: string) => tool.includes('ANSYS') || tool.includes('COMSOL') || tool.includes('Abaqus'))) {
      if (laptop.ram_gb < 16) {
        demandingCourses.push('Finite Element Analysis');
      }
    }

    // Check for ML/AI
    if (curriculum.software_tools.some((tool: string) => tool.includes('TensorFlow') || tool.includes('PyTorch'))) {
      if (!laptop.gpu.includes('RTX') && !laptop.gpu.includes('M2 GPU') && !laptop.gpu.includes('M3 GPU')) {
        demandingCourses.push('Machine Learning and AI');
      }
    }

    // Check for VLSI/Circuit Design
    if (curriculum.software_tools.some((tool: string) => tool.includes('Cadence') || tool.includes('Verilog') || tool.includes('VHDL'))) {
      if (laptop.ram_gb < 8) {
        demandingCourses.push('VLSI Design');
      }
    }

    // Check for Robotics
    if (curriculum.software_tools.some((tool: string) => tool.includes('ROS'))) {
      if (laptop.ram_gb < 8) {
        demandingCourses.push('Robotics');
      }
    }

    return demandingCourses.length > 0 ? demandingCourses : ['Most courses should be manageable'];
  }

  private getUpgradeRecommendations(laptop: any, curriculum: any): string[] {
    const recommendations: string[] = [];

    // RAM upgrade
    if (laptop.ram_gb < curriculum.hardware_requirements.ram_gb) {
      recommendations.push(`Upgrade RAM to ${curriculum.hardware_requirements.ram_gb}GB for better performance`);
    }

    // Storage upgrade
    if (laptop.storage_gb < curriculum.hardware_requirements.storage_gb) {
      recommendations.push(`Add external SSD (${curriculum.hardware_requirements.storage_gb}GB+) for project files and datasets`);
    }

    // GPU upgrade
    if (curriculum.hardware_requirements.gpu_intensity === 'high' && !laptop.gpu.includes('RTX') && !laptop.gpu.includes('M2 GPU') && !laptop.gpu.includes('M3 GPU')) {
      recommendations.push('Consider external GPU or upgrade to laptop with dedicated GPU for ML/graphics tasks');
    }

    // Cooling
    if (curriculum.hardware_requirements.cpu_intensity === 'high' || curriculum.hardware_requirements.gpu_intensity === 'high') {
      recommendations.push('Use laptop cooling pad during intensive computations');
    }

    // Software
    recommendations.push(`Install required software: ${curriculum.software_tools.slice(0, 3).join(', ')}`);

    return recommendations;
  }

  private generateReasoning(score: number, remainingYears: number, replacementNecessary: boolean, curriculum: any): string {
    if (replacementNecessary) {
      return `Your laptop's specifications fall short of the requirements for ${curriculum.branch}. Replacement is recommended to handle upcoming coursework effectively.`;
    }

    if (score >= 80) {
      return `Your laptop is well-suited for ${curriculum.branch}. It should handle all coursework comfortably for the remaining ${remainingYears} years.`;
    } else if (score >= 60) {
      return `Your laptop can handle most ${curriculum.branch} coursework, but may struggle with some demanding tasks. Consider upgrades for better performance.`;
    } else {
      return `Your laptop meets basic requirements for ${curriculum.branch}, but may face challenges with intensive tasks. Upgrades are recommended.`;
    }
  }

  private getHardwareRecommendations(curriculum: any): string[] {
    const recommendations: string[] = [];

    if (curriculum.hardware_requirements.cpu_intensity === 'high') {
      recommendations.push('High-performance CPU (Intel i7/i9 or Apple M2/M3) recommended');
    }

    if (curriculum.hardware_requirements.gpu_intensity === 'high') {
      recommendations.push('Dedicated GPU (NVIDIA RTX series) strongly recommended for ML/graphics tasks');
    }

    recommendations.push(`Minimum ${curriculum.hardware_requirements.ram_gb}GB RAM for smooth multitasking`);
    recommendations.push(`At least ${curriculum.hardware_requirements.storage_gb}GB SSD storage for projects and datasets`);

    return recommendations;
  }

  private getAvailableUniversities(): string[] {
    return this.laptopService.getCurricula().map(c => `${c.university} - ${c.branch}`);
  }
}
