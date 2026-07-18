import { ToolDecorator as Tool, Widget, z, ExecutionContext, Injectable } from '@nitrostack/core';
import { LaptopService } from '../../services/laptop.service.js';
import { getSoftwareRequirements, listAvailableSoftware } from './software_requirements.js';

@Injectable({ deps: [LaptopService] })
export class RecommendTools {
  constructor(private laptopService: LaptopService) {}

  @Tool({
    name: 'recommend_laptop',
    description: 'Recommend laptops based on university curriculum, branch, year, and budget. Returns 3-5 laptop recommendations with performance scores and curriculum-based reasoning.',
    inputSchema: z.object({
      university: z.string().describe('University name (e.g., "IIT Delhi", "IIT Bombay")'),
      branch: z.string().describe('Engineering branch (e.g., "Computer Science Engineering", "Mechanical Engineering")'),
      year: z.number().describe('Current academic year (1-4)'),
      budget: z.number().describe('Budget in INR')
    }),
    examples: {
      request: {
        university: 'IIT Delhi',
        branch: 'Computer Science Engineering',
        year: 2,
        budget: 80000
      },
      response: {
        recommendations: [
          {
            laptop_name: 'ASUS VivoBook 15',
            price_inr: 45000,
            performance_score: 65,
            value_for_money_score: 78,
            expected_usability_years: 2.5,
            why_recommended: 'Good balance of performance and affordability for CSE coursework',
            supports_subjects: ['Python programming', 'Web development', 'Database systems'],
            advantages: ['Affordable', 'Good battery life', 'Lightweight'],
            limitations: ['Limited GPU for ML tasks', 'Moderate RAM'],
            imageUrl: 'https://example.com/image.jpg'
          }
        ]
      }
    }
  })
  @Widget('recommendations')
  async recommendLaptop(input: any, ctx: ExecutionContext) {
    ctx.logger.info('Recommending laptops', {
      university: input.university,
      branch: input.branch,
      year: input.year,
      budget: input.budget
    });

    // Get curriculum data
    const curriculum = this.laptopService.getCurriculumByUniversityAndBranch(input.university, input.branch);
    
    if (!curriculum) {
      ctx.logger.warn('Curriculum not found, using general engineering requirements');
    }

    // Get laptops within budget
    const laptopsInBudget = this.laptopService.searchLaptopsByBudget(input.budget);

    if (laptopsInBudget.length === 0) {
      return {
        recommendations: [],
        message: `No laptops found within budget of ₹${input.budget}. Please increase budget or check available options.`
      };
    }

    // Score and rank laptops
    const scoredLaptops = laptopsInBudget.map(laptop => {
      const performanceScore = this.laptopService.calculatePerformanceScore(laptop);
      const valueScore = this.laptopService.calculateValueForMoneyScore(laptop, input.budget);
      
      let curriculumMatch = { score: 50, reasoning: 'General engineering workload' };
      if (curriculum) {
        curriculumMatch = this.laptopService.matchLaptopToCurriculum(laptop, curriculum);
      }

      const usabilityYears = curriculum 
        ? this.laptopService.estimateUsabilityYears(laptop, curriculum, input.year)
        : 2.5;

      return {
        laptop,
        performanceScore,
        valueScore,
        curriculumMatch,
        usabilityYears,
        finalScore: (performanceScore * 0.3) + (valueScore * 0.3) + (curriculumMatch.score * 0.4)
      };
    });

    // Sort by final score and take top 5
    const topRecommendations = scoredLaptops
      .sort((a, b) => b.finalScore - a.finalScore)
      .slice(0, 5);

    // Format recommendations
    const recommendations = topRecommendations.map(rec => {
      const laptop = rec.laptop;
      const subjects = curriculum?.subjects.slice(0, 3) || ['Programming', 'Data Structures', 'Algorithms'];
      
      return {
        laptop_name: `${laptop.brand} ${laptop.model}`,
        price_inr: laptop.price_inr,
        performance_score: Math.round(rec.performanceScore),
        value_for_money_score: Math.round(rec.valueScore),
        expected_usability_years: rec.usabilityYears,
        why_recommended: rec.curriculumMatch.reasoning,
        supports_subjects: subjects,
        advantages: this.getAdvantages(laptop, curriculum),
        limitations: this.getLimitations(laptop, curriculum),
        imageUrl: laptop.imageUrl,
        specs: {
          cpu: laptop.cpu,
          gpu: laptop.gpu,
          ram_gb: laptop.ram_gb,
          storage_gb: laptop.storage_gb,
          display: laptop.display,
          battery_hours: laptop.battery_hours,
          weight_kg: laptop.weight_kg
        }
      };
    });

    return {
      university: input.university,
      branch: input.branch,
      year: input.year,
      budget: input.budget,
      recommendations,
      curriculum_summary: curriculum ? {
        subjects: curriculum.subjects,
        software_tools: curriculum.software_tools,
        workload: curriculum.workload_summary
      } : null
    };
  }

  @Tool({
    name: 'compare_laptops',
    description: 'Compare two laptops side-by-side with detailed specifications and suitability scores for different engineering tasks.',
    inputSchema: z.object({
      laptop_1: z.string().describe('First laptop name (e.g., "Dell XPS 13", "MacBook Air M2")'),
      laptop_2: z.string().describe('Second laptop name (e.g., "ASUS VivoBook 15", "HP Pavilion 15")')
    }),
    examples: {
      request: {
        laptop_1: 'Dell XPS 13',
        laptop_2: 'MacBook Air M2'
      },
      response: {
        comparison: {
          cpu: { laptop_1: 'Intel Core i7-1360P', laptop_2: 'Apple M2', winner: 'Tie' },
          gpu: { laptop_1: 'Intel Iris Xe', laptop_2: 'Apple M2 GPU', winner: 'Tie' },
          overall_winner: 'MacBook Air M2'
        }
      }
    }
  })
  @Widget('laptop-comparison-table')
  async compareLaptops(input: any, ctx: ExecutionContext) {
    ctx.logger.info('Comparing laptops', {
      laptop_1: input.laptop_1,
      laptop_2: input.laptop_2
    });

    const laptop1 = this.laptopService.getLaptopByName(input.laptop_1);
    const laptop2 = this.laptopService.getLaptopByName(input.laptop_2);

    if (!laptop1 || !laptop2) {
      return {
        error: `One or both laptops not found. Laptop 1: ${laptop1 ? 'found' : 'not found'}, Laptop 2: ${laptop2 ? 'found' : 'not found'}`
      };
    }

    const comparison = {
      laptop_1_name: `${laptop1.brand} ${laptop1.model}`,
      laptop_2_name: `${laptop2.brand} ${laptop2.model}`,
      laptop_1_image: laptop1.imageUrl,
      laptop_2_image: laptop2.imageUrl,
      specs: {
        cpu: {
          laptop_1: laptop1.cpu,
          laptop_2: laptop2.cpu,
          winner: this.compareCPU(laptop1.cpu, laptop2.cpu)
        },
        gpu: {
          laptop_1: laptop1.gpu,
          laptop_2: laptop2.gpu,
          winner: this.compareGPU(laptop1.gpu, laptop2.gpu)
        },
        ram: {
          laptop_1: `${laptop1.ram_gb}GB`,
          laptop_2: `${laptop2.ram_gb}GB`,
          winner: laptop1.ram_gb > laptop2.ram_gb ? 'Laptop 1' : laptop2.ram_gb > laptop1.ram_gb ? 'Laptop 2' : 'Tie'
        },
        storage: {
          laptop_1: `${laptop1.storage_gb}GB`,
          laptop_2: `${laptop2.storage_gb}GB`,
          winner: laptop1.storage_gb > laptop2.storage_gb ? 'Laptop 1' : laptop2.storage_gb > laptop1.storage_gb ? 'Laptop 2' : 'Tie'
        },
        display: {
          laptop_1: laptop1.display,
          laptop_2: laptop2.display,
          winner: this.compareDisplay(laptop1.display, laptop2.display)
        },
        battery: {
          laptop_1: `${laptop1.battery_hours}h`,
          laptop_2: `${laptop2.battery_hours}h`,
          winner: laptop1.battery_hours > laptop2.battery_hours ? 'Laptop 1' : laptop2.battery_hours > laptop1.battery_hours ? 'Laptop 2' : 'Tie'
        },
        weight: {
          laptop_1: `${laptop1.weight_kg}kg`,
          laptop_2: `${laptop2.weight_kg}kg`,
          winner: laptop1.weight_kg < laptop2.weight_kg ? 'Laptop 1' : laptop2.weight_kg < laptop1.weight_kg ? 'Laptop 2' : 'Tie'
        },
        price: {
          laptop_1: `₹${laptop1.price_inr}`,
          laptop_2: `₹${laptop2.price_inr}`,
          winner: laptop1.price_inr < laptop2.price_inr ? 'Laptop 1' : laptop2.price_inr < laptop1.price_inr ? 'Laptop 2' : 'Tie'
        }
      },
      suitability: {
        cad_suitability: {
          laptop_1: this.rateSuitability(laptop1, 'cad'),
          laptop_2: this.rateSuitability(laptop2, 'cad'),
          winner: this.rateSuitability(laptop1, 'cad') > this.rateSuitability(laptop2, 'cad') ? 'Laptop 1' : 'Laptop 2'
        },
        ai_ml_suitability: {
          laptop_1: this.rateSuitability(laptop1, 'ai_ml'),
          laptop_2: this.rateSuitability(laptop2, 'ai_ml'),
          winner: this.rateSuitability(laptop1, 'ai_ml') > this.rateSuitability(laptop2, 'ai_ml') ? 'Laptop 1' : 'Laptop 2'
        },
        robotics_suitability: {
          laptop_1: this.rateSuitability(laptop1, 'robotics'),
          laptop_2: this.rateSuitability(laptop2, 'robotics'),
          winner: this.rateSuitability(laptop1, 'robotics') > this.rateSuitability(laptop2, 'robotics') ? 'Laptop 1' : 'Laptop 2'
        },
        programming_suitability: {
          laptop_1: this.rateSuitability(laptop1, 'programming'),
          laptop_2: this.rateSuitability(laptop2, 'programming'),
          winner: this.rateSuitability(laptop1, 'programming') > this.rateSuitability(laptop2, 'programming') ? 'Laptop 1' : 'Laptop 2'
        }
      },
      overall_winner: this.determineOverallWinner(laptop1, laptop2),
      reasoning: this.getComparisonReasoning(laptop1, laptop2)
    };

    return comparison;
  }

  @Tool({
    name: 'check_software_compatibility',
    description: 'Check if a laptop is compatible with specific software (AutoCAD, MATLAB, Unity, TensorFlow, etc.). Returns compatibility status, performance expectations, and optimization suggestions.',
    inputSchema: z.object({
      laptop_model: z.string().describe('Laptop model name (e.g., "Dell XPS 13", "MacBook Air M2", "ASUS VivoBook 15")'),
      software_name: z.string().describe('Software name (e.g., "AutoCAD", "MATLAB", "Unity", "TensorFlow", "Blender", "Revit")')
    }),
    examples: {
      request: {
        laptop_model: 'Dell XPS 13',
        software_name: 'AutoCAD'
      },
      response: {
        compatible: 'marginal',
        reason: 'CPU and RAM meet minimum requirements, but integrated GPU may struggle with complex 3D models',
        performance_expectation: 'usable but slow',
        suggested_settings: ['Reduce viewport quality', 'Disable real-time rendering', 'Use 2D drafting mode for large files'],
        software_name: 'AutoCAD',
        laptop_model: 'Dell XPS 13'
      }
    }
  })
  async checkSoftwareCompatibility(input: any, ctx: ExecutionContext) {
    ctx.logger.info('Checking software compatibility', {
      laptop_model: input.laptop_model,
      software_name: input.software_name
    });

    // Get laptop specs
    const laptop = this.laptopService.getLaptopByName(input.laptop_model);
    if (!laptop) {
      return {
        error: `Laptop "${input.laptop_model}" not found in database`,
        available_laptops: 'Please check the laptop name and try again'
      };
    }

    // Get software requirements
    const softwareReq = getSoftwareRequirements(input.software_name);

    if (!softwareReq) {
      // Fallback: use heuristic-based compatibility
      return this.checkCompatibilityFallback(laptop, input.software_name, ctx);
    }

    // Compare specs against requirements
    const cpuScore = this.getCPUScore(laptop.cpu);
    const minCPUScore = this.getCPUScore(softwareReq.minCPU);
    const recommendedCPUScore = this.getCPUScore(softwareReq.recommendedCPU);

    const gpuScore = this.getGPUScore(laptop.gpu);
    const minGPUScore = softwareReq.minGPU ? this.getGPUScore(softwareReq.minGPU) : 0;
    const recommendedGPUScore = softwareReq.recommendedGPU ? this.getGPUScore(softwareReq.recommendedGPU) : 0;

    // Determine compatibility
    const cpuMeetsMin = cpuScore >= minCPUScore;
    const cpuMeetsRecommended = cpuScore >= recommendedCPUScore;
    const ramMeetsMin = laptop.ram_gb >= softwareReq.minRAM;
    const ramMeetsRecommended = laptop.ram_gb >= softwareReq.recommendedRAM;
    const gpuMeetsMin = !softwareReq.minGPU || gpuScore >= minGPUScore;
    const gpuMeetsRecommended = !softwareReq.recommendedGPU || gpuScore >= recommendedGPUScore;

    let compatible: 'yes' | 'marginal' | 'no';
    let performanceExpectation: string;
    let reason: string;
    const suggestedSettings: string[] = [];

    // Determine compatibility level
    if (cpuMeetsMin && ramMeetsMin && gpuMeetsMin) {
      if (cpuMeetsRecommended && ramMeetsRecommended && gpuMeetsRecommended) {
        compatible = 'yes';
        performanceExpectation = 'smooth';
        reason = `Laptop exceeds recommended specs for ${softwareReq.name}. Excellent performance expected.`;
      } else {
        compatible = 'marginal';
        performanceExpectation = 'usable but slow';
        reason = `Laptop meets minimum requirements but falls short of recommended specs for ${softwareReq.name}.`;
        
        if (!cpuMeetsRecommended) suggestedSettings.push('Use single-threaded mode if available');
        if (!ramMeetsRecommended) suggestedSettings.push('Close other applications to free up RAM');
        if (!gpuMeetsRecommended) suggestedSettings.push('Reduce rendering quality and disable GPU acceleration if available');
      }
    } else {
      compatible = 'no';
      performanceExpectation = 'not recommended';
      const missingSpecs: string[] = [];
      if (!cpuMeetsMin) missingSpecs.push('CPU');
      if (!ramMeetsMin) missingSpecs.push('RAM');
      if (!gpuMeetsMin) missingSpecs.push('GPU');
      reason = `Laptop does not meet minimum requirements for ${softwareReq.name}. Missing: ${missingSpecs.join(', ')}.`;
      suggestedSettings.push('Consider upgrading to a more powerful laptop');
    }

    // Add software-specific suggestions
    if (softwareReq.category === 'cad' && !gpuMeetsRecommended) {
      suggestedSettings.push('Use 2D drafting mode for large files');
      suggestedSettings.push('Reduce viewport quality');
    }
    if (softwareReq.category === 'ml' && !gpuMeetsRecommended) {
      suggestedSettings.push('Use CPU-based training (slower)');
      suggestedSettings.push('Reduce batch size for training');
      suggestedSettings.push('Use model quantization to reduce memory usage');
    }
    if (softwareReq.category === 'game_engine' && !gpuMeetsRecommended) {
      suggestedSettings.push('Reduce graphics quality settings');
      suggestedSettings.push('Lower resolution for real-time preview');
      suggestedSettings.push('Disable ray-tracing and advanced effects');
    }
    if (softwareReq.category === 'graphics' && !gpuMeetsRecommended) {
      suggestedSettings.push('Reduce preview quality');
      suggestedSettings.push('Disable real-time effects');
      suggestedSettings.push('Use software rendering instead of GPU acceleration');
    }

    return {
      compatible,
      reason,
      performance_expectation: performanceExpectation,
      suggested_settings: suggestedSettings.length > 0 ? suggestedSettings : ['No special settings needed'],
      software_name: softwareReq.name,
      laptop_model: `${laptop.brand} ${laptop.model}`,
      laptop_specs: {
        cpu: laptop.cpu,
        gpu: laptop.gpu,
        ram_gb: laptop.ram_gb,
        storage_gb: laptop.storage_gb
      },
      software_requirements: {
        min_cpu: softwareReq.minCPU,
        min_ram_gb: softwareReq.minRAM,
        min_gpu: softwareReq.minGPU || 'Integrated graphics',
        recommended_cpu: softwareReq.recommendedCPU,
        recommended_ram_gb: softwareReq.recommendedRAM,
        recommended_gpu: softwareReq.recommendedGPU || 'Integrated graphics'
      },
      notes: softwareReq.notes
    };
  }

  private checkCompatibilityFallback(laptop: any, softwareName: string, ctx: ExecutionContext) {
    // Fallback heuristic-based compatibility for unknown software
    ctx.logger.info('Using fallback compatibility check for unknown software', { software: softwareName });

    const cpuScore = this.getCPUScore(laptop.cpu);
    const gpuScore = this.getGPUScore(laptop.gpu);
    const ramGb = laptop.ram_gb;

    // Classify laptop tier
    let laptopTier: 'budget' | 'mid' | 'high-end';
    if (cpuScore <= 4 || ramGb < 8) {
      laptopTier = 'budget';
    } else if (cpuScore <= 7 || ramGb < 16) {
      laptopTier = 'mid';
    } else {
      laptopTier = 'high-end';
    }

    // Classify software type from name
    const softwareLower = softwareName.toLowerCase();
    let softwareType: 'light' | 'moderate' | 'heavy' = 'moderate';
    const lightKeywords = ['notepad', 'vscode', 'sublime', 'atom', 'git', 'docker', 'python', 'node'];
    const heavyKeywords = ['unreal', 'maya', 'cinema4d', 'houdini', 'vray', 'octane', 'redshift'];

    if (lightKeywords.some(kw => softwareLower.includes(kw))) {
      softwareType = 'light';
    } else if (heavyKeywords.some(kw => softwareLower.includes(kw))) {
      softwareType = 'heavy';
    }

    // Determine compatibility
    let compatible: 'yes' | 'marginal' | 'no';
    let performanceExpectation: string;
    let reason: string;
    const suggestedSettings: string[] = [];

    if (softwareType === 'light') {
      compatible = 'yes';
      performanceExpectation = 'smooth';
      reason = `${softwareName} is lightweight and should run smoothly on your ${laptopTier}-tier laptop.`;
    } else if (softwareType === 'moderate') {
      if (laptopTier === 'budget') {
        compatible = 'marginal';
        performanceExpectation = 'usable but slow';
        reason = `${softwareName} is moderately demanding. Your ${laptopTier}-tier laptop may experience slowdowns.`;
        suggestedSettings.push('Close unnecessary applications');
        suggestedSettings.push('Ensure sufficient disk space');
      } else {
        compatible = 'yes';
        performanceExpectation = 'smooth';
        reason = `${softwareName} should run well on your ${laptopTier}-tier laptop.`;
      }
    } else {
      // Heavy software
      if (laptopTier === 'budget') {
        compatible = 'no';
        performanceExpectation = 'not recommended';
        reason = `${softwareName} is very demanding. Your ${laptopTier}-tier laptop is not recommended for this software.`;
        suggestedSettings.push('Consider upgrading to a more powerful laptop');
      } else if (laptopTier === 'mid') {
        compatible = 'marginal';
        performanceExpectation = 'usable but slow';
        reason = `${softwareName} is demanding. Your ${laptopTier}-tier laptop may struggle with complex projects.`;
        suggestedSettings.push('Reduce project complexity');
        suggestedSettings.push('Use lower quality settings');
        if (gpuScore < 7) suggestedSettings.push('Disable GPU acceleration if available');
      } else {
        compatible = 'yes';
        performanceExpectation = 'smooth';
        reason = `${softwareName} should run well on your ${laptopTier}-tier laptop.`;
      }
    }

    return {
      compatible,
      reason,
      performance_expectation: performanceExpectation,
      suggested_settings: suggestedSettings.length > 0 ? suggestedSettings : ['No special settings needed'],
      software_name: softwareName,
      laptop_model: `${laptop.brand} ${laptop.model}`,
      laptop_specs: {
        cpu: laptop.cpu,
        gpu: laptop.gpu,
        ram_gb: laptop.ram_gb,
        storage_gb: laptop.storage_gb
      },
      note: 'Software requirements not found in database. Using heuristic-based compatibility assessment.',
      available_software: listAvailableSoftware()
    };
  }

  private compareCPU(cpu1: string, cpu2: string): string {
    const score1 = this.getCPUScore(cpu1);
    const score2 = this.getCPUScore(cpu2);
    if (score1 > score2) return 'Laptop 1';
    if (score2 > score1) return 'Laptop 2';
    return 'Tie';
  }

  private getCPUScore(cpu: string): number {
    if (cpu.includes('i9') || cpu.includes('M3 Max')) return 10;
    if (cpu.includes('i7') || cpu.includes('M3 Pro') || cpu.includes('M2')) return 8;
    if (cpu.includes('i5')) return 6;
    return 4;
  }

  private compareGPU(gpu1: string, gpu2: string): string {
    const score1 = this.getGPUScore(gpu1);
    const score2 = this.getGPUScore(gpu2);
    if (score1 > score2) return 'Laptop 1';
    if (score2 > score1) return 'Laptop 2';
    return 'Tie';
  }

  private getGPUScore(gpu: string): number {
    if (gpu.includes('RTX 3080') || gpu.includes('RTX 4090')) return 10;
    if (gpu.includes('RTX 3070') || gpu.includes('RTX 4080')) return 9;
    if (gpu.includes('RTX 3060') || gpu.includes('RTX 4070')) return 8;
    if (gpu.includes('RTX 3050') || gpu.includes('RTX 4060')) return 7;
    if (gpu.includes('M3 GPU') || gpu.includes('M2 GPU')) return 7;
    if (gpu.includes('Iris Xe')) return 5;
    return 3;
  }

  private compareDisplay(display1: string, display2: string): string {
    const score1 = this.getDisplayScore(display1);
    const score2 = this.getDisplayScore(display2);
    if (score1 > score2) return 'Laptop 1';
    if (score2 > score1) return 'Laptop 2';
    return 'Tie';
  }

  private getDisplayScore(display: string): number {
    let score = 0;
    if (display.includes('OLED') || display.includes('XDR')) score += 3;
    if (display.includes('Retina')) score += 2;
    if (display.includes('360Hz')) score += 3;
    if (display.includes('165Hz')) score += 2;
    if (display.includes('144Hz')) score += 1;
    if (display.includes('4K')) score += 2;
    return score || 1;
  }

  private rateSuitability(laptop: any, type: string): number {
    let score = 0;

    if (type === 'cad') {
      if (laptop.ram_gb >= 16) score += 20;
      else if (laptop.ram_gb >= 8) score += 10;
      if (laptop.gpu.includes('RTX') || laptop.gpu.includes('M2 GPU') || laptop.gpu.includes('M3 GPU')) score += 20;
      else if (laptop.gpu.includes('Iris Xe')) score += 10;
      if (laptop.cpu.includes('i7') || laptop.cpu.includes('i9') || laptop.cpu.includes('M2') || laptop.cpu.includes('M3')) score += 15;
      else score += 8;
    } else if (type === 'ai_ml') {
      if (laptop.gpu.includes('RTX 3070') || laptop.gpu.includes('RTX 3080') || laptop.gpu.includes('RTX 4080') || laptop.gpu.includes('RTX 4090')) score += 25;
      else if (laptop.gpu.includes('RTX')) score += 15;
      else if (laptop.gpu.includes('M2 GPU') || laptop.gpu.includes('M3 GPU')) score += 12;
      else score += 5;
      if (laptop.ram_gb >= 16) score += 15;
      else if (laptop.ram_gb >= 8) score += 8;
      if (laptop.cpu.includes('i9') || laptop.cpu.includes('M3 Pro') || laptop.cpu.includes('M3 Max')) score += 10;
      else score += 5;
    } else if (type === 'robotics') {
      if (laptop.cpu.includes('i7') || laptop.cpu.includes('i9') || laptop.cpu.includes('M2') || laptop.cpu.includes('M3')) score += 15;
      else score += 8;
      if (laptop.ram_gb >= 16) score += 15;
      else if (laptop.ram_gb >= 8) score += 10;
      if (laptop.battery_hours >= 10) score += 10;
      else if (laptop.battery_hours >= 8) score += 5;
    } else if (type === 'programming') {
      if (laptop.cpu.includes('i7') || laptop.cpu.includes('i9') || laptop.cpu.includes('M2') || laptop.cpu.includes('M3')) score += 15;
      else if (laptop.cpu.includes('i5')) score += 10;
      else score += 5;
      if (laptop.ram_gb >= 16) score += 15;
      else if (laptop.ram_gb >= 8) score += 10;
      else score += 5;
      if (laptop.storage_gb >= 512) score += 10;
      else score += 5;
    }

    return Math.min(100, score);
  }

  private determineOverallWinner(laptop1: any, laptop2: any): string {
    const score1 = this.laptopService.calculatePerformanceScore(laptop1);
    const score2 = this.laptopService.calculatePerformanceScore(laptop2);

    if (score1 > score2) return `${laptop1.brand} ${laptop1.model}`;
    if (score2 > score1) return `${laptop2.brand} ${laptop2.model}`;
    return 'Tie';
  }

  private getComparisonReasoning(laptop1: any, laptop2: any): string {
    const score1 = this.laptopService.calculatePerformanceScore(laptop1);
    const score2 = this.laptopService.calculatePerformanceScore(laptop2);

    if (score1 > score2) {
      return `${laptop1.brand} ${laptop1.model} offers better overall performance with superior CPU and GPU capabilities.`;
    } else if (score2 > score1) {
      return `${laptop2.brand} ${laptop2.model} offers better overall performance with superior CPU and GPU capabilities.`;
    } else {
      return 'Both laptops offer comparable performance. Choice depends on specific needs and preferences.';
    }
  }

  private getAdvantages(laptop: any, curriculum: any): string[] {
    const advantages: string[] = [];

    if (laptop.price_inr < 60000) advantages.push('Budget-friendly');
    if (laptop.battery_hours >= 12) advantages.push('Excellent battery life');
    if (laptop.weight_kg < 1.5) advantages.push('Highly portable');
    if (laptop.ram_gb >= 16) advantages.push('Ample RAM for multitasking');
    if (laptop.gpu.includes('RTX')) advantages.push('Dedicated GPU for graphics');
    if (laptop.display.includes('OLED')) advantages.push('Premium display quality');

    return advantages.length > 0 ? advantages : ['Solid all-rounder'];
  }

  private getLimitations(laptop: any, curriculum: any): string[] {
    const limitations: string[] = [];

    if (laptop.price_inr > 150000) limitations.push('Premium pricing');
    if (laptop.battery_hours < 7) limitations.push('Limited battery life');
    if (laptop.weight_kg > 2.2) limitations.push('Heavier for portability');
    if (laptop.ram_gb < 8) limitations.push('Limited RAM for heavy tasks');
    if (laptop.gpu.includes('Iris Xe') && curriculum?.hardware_requirements.gpu_intensity === 'high') {
      limitations.push('Integrated GPU may struggle with ML/graphics tasks');
    }
    if (laptop.storage_gb < 512) limitations.push('Limited storage space');

    return limitations.length > 0 ? limitations : ['No major limitations'];
  }
}
