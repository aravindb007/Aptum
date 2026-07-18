import * as fs from 'fs';
import * as path from 'path';

export interface Laptop {
  id: string;
  brand: string;
  model: string;
  cpu: string;
  gpu: string;
  ram_gb: number;
  storage_gb: number;
  display: string;
  battery_hours: number;
  weight_kg: number;
  price_inr: number;
  release_year: number;
  imageUrl: string;
}

export interface Curriculum {
  id: string;
  university: string;
  branch: string;
  subjects: string[];
  software_tools: string[];
  hardware_requirements: {
    cpu_intensity: string;
    gpu_intensity: string;
    ram_gb: number;
    storage_gb: number;
  };
  workload_summary: string;
}

export class LaptopService {
  private laptops: Laptop[] = [];
  private curricula: Curriculum[] = [];

  constructor() {
    this.loadFixtures();
  }

  private loadFixtures() {
    try {
      const laptopsPath = path.join(process.cwd(), 'fixtures', 'laptops.json');
      const curriculaPath = path.join(process.cwd(), 'fixtures', 'curricula.json');

      if (fs.existsSync(laptopsPath)) {
        const laptopsData = fs.readFileSync(laptopsPath, 'utf-8');
        this.laptops = JSON.parse(laptopsData);
      }

      if (fs.existsSync(curriculaPath)) {
        const curriculaData = fs.readFileSync(curriculaPath, 'utf-8');
        this.curricula = JSON.parse(curriculaData);
      }
    } catch (error) {
      // Silently fail if fixtures not found
    }
  }

  getLaptops(): Laptop[] {
    return this.laptops;
  }

  getCurricula(): Curriculum[] {
    return this.curricula;
  }

  getLaptopById(id: string): Laptop | undefined {
    return this.laptops.find(l => l.id.toLowerCase() === id.toLowerCase());
  }

  getLaptopByName(name: string): Laptop | undefined {
    const normalizedName = name.toLowerCase();
    return this.laptops.find(l => 
      `${l.brand} ${l.model}`.toLowerCase() === normalizedName ||
      l.model.toLowerCase() === normalizedName
    );
  }

  getCurriculumByUniversityAndBranch(university: string, branch: string): Curriculum | undefined {
    return this.curricula.find(c => 
      c.university.toLowerCase() === university.toLowerCase() &&
      c.branch.toLowerCase() === branch.toLowerCase()
    );
  }

  searchLaptopsByBudget(maxPrice: number): Laptop[] {
    return this.laptops.filter(l => l.price_inr <= maxPrice).sort((a, b) => a.price_inr - b.price_inr);
  }

  calculatePerformanceScore(laptop: Laptop): number {
    let score = 0;

    // CPU scoring
    if (laptop.cpu.includes('i9') || laptop.cpu.includes('M3 Pro') || laptop.cpu.includes('M3 Max')) score += 25;
    else if (laptop.cpu.includes('i7') || laptop.cpu.includes('M2') || laptop.cpu.includes('M3')) score += 20;
    else if (laptop.cpu.includes('i5')) score += 15;
    else score += 10;

    // GPU scoring
    if (laptop.gpu.includes('RTX 3080') || laptop.gpu.includes('RTX 4090')) score += 25;
    else if (laptop.gpu.includes('RTX 3070') || laptop.gpu.includes('RTX 4080')) score += 20;
    else if (laptop.gpu.includes('RTX 3060') || laptop.gpu.includes('RTX 4070')) score += 15;
    else if (laptop.gpu.includes('RTX 3050') || laptop.gpu.includes('RTX 4060')) score += 10;
    else if (laptop.gpu.includes('Iris Xe') || laptop.gpu.includes('M2 GPU') || laptop.gpu.includes('M3 GPU')) score += 12;
    else score += 5;

    // RAM scoring
    if (laptop.ram_gb >= 32) score += 15;
    else if (laptop.ram_gb >= 16) score += 12;
    else if (laptop.ram_gb >= 8) score += 8;
    else score += 5;

    // Storage scoring
    if (laptop.storage_gb >= 1024) score += 10;
    else if (laptop.storage_gb >= 512) score += 8;
    else score += 5;

    return Math.min(100, score);
  }

  calculateValueForMoneyScore(laptop: Laptop, budget: number): number {
    const performanceScore = this.calculatePerformanceScore(laptop);
    const priceRatio = (budget - laptop.price_inr) / budget;
    const valueScore = (performanceScore * 0.7) + (Math.max(0, priceRatio) * 100 * 0.3);
    return Math.min(100, Math.max(0, valueScore));
  }

  matchLaptopToCurriculum(laptop: Laptop, curriculum: Curriculum): { score: number; reasoning: string } {
    let score = 0;
    const reasons: string[] = [];

    // Check RAM requirement
    if (laptop.ram_gb >= curriculum.hardware_requirements.ram_gb) {
      score += 20;
      reasons.push(`${laptop.ram_gb}GB RAM meets requirement of ${curriculum.hardware_requirements.ram_gb}GB`);
    } else {
      score += 10;
      reasons.push(`${laptop.ram_gb}GB RAM is below recommended ${curriculum.hardware_requirements.ram_gb}GB`);
    }

    // Check storage requirement
    if (laptop.storage_gb >= curriculum.hardware_requirements.storage_gb) {
      score += 15;
      reasons.push(`${laptop.storage_gb}GB storage sufficient for coursework`);
    } else {
      score += 8;
      reasons.push(`${laptop.storage_gb}GB storage may be tight for large projects`);
    }

    // Check CPU intensity
    if (curriculum.hardware_requirements.cpu_intensity === 'high') {
      if (laptop.cpu.includes('i7') || laptop.cpu.includes('i9') || laptop.cpu.includes('M2') || laptop.cpu.includes('M3')) {
        score += 20;
        reasons.push('Powerful CPU suitable for heavy computational workloads');
      } else if (laptop.cpu.includes('i5')) {
        score += 12;
        reasons.push('Moderate CPU may handle most tasks but could struggle with heavy computations');
      } else {
        score += 5;
        reasons.push('CPU may be limiting for intensive computational tasks');
      }
    } else {
      score += 15;
      reasons.push('CPU adequate for moderate workloads');
    }

    // Check GPU intensity
    if (curriculum.hardware_requirements.gpu_intensity === 'high') {
      if (laptop.gpu.includes('RTX') || laptop.gpu.includes('M2 GPU') || laptop.gpu.includes('M3 GPU')) {
        score += 20;
        reasons.push('Dedicated GPU excellent for ML/AI and graphics-heavy tasks');
      } else if (laptop.gpu.includes('Iris Xe')) {
        score += 12;
        reasons.push('Integrated GPU can handle moderate graphics tasks');
      } else {
        score += 5;
        reasons.push('Limited GPU capability for graphics-intensive work');
      }
    } else if (curriculum.hardware_requirements.gpu_intensity === 'medium') {
      if (laptop.gpu.includes('RTX') || laptop.gpu.includes('Iris Xe') || laptop.gpu.includes('M2 GPU') || laptop.gpu.includes('M3 GPU')) {
        score += 15;
        reasons.push('GPU suitable for moderate graphics and simulation tasks');
      } else {
        score += 8;
        reasons.push('GPU capability adequate for basic graphics tasks');
      }
    } else {
      score += 10;
      reasons.push('GPU not critical for this curriculum');
    }

    // Portability bonus for engineering students
    if (laptop.weight_kg < 1.5) {
      score += 10;
      reasons.push('Lightweight and portable for campus use');
    } else if (laptop.weight_kg < 2.0) {
      score += 5;
      reasons.push('Reasonably portable for a workstation');
    }

    return {
      score: Math.min(100, score),
      reasoning: reasons.join('; ')
    };
  }

  estimateUsabilityYears(laptop: Laptop, curriculum: Curriculum, currentYear: number): number {
    const totalYears = 4; // Standard engineering degree
    const remainingYears = totalYears - currentYear + 1;

    // Estimate based on specs
    let yearsRemaining = remainingYears;

    // Degrade if specs are below requirements
    if (laptop.ram_gb < curriculum.hardware_requirements.ram_gb) {
      yearsRemaining -= 0.5;
    }
    if (laptop.storage_gb < curriculum.hardware_requirements.storage_gb) {
      yearsRemaining -= 0.3;
    }

    // Bonus if specs exceed requirements
    if (laptop.ram_gb > curriculum.hardware_requirements.ram_gb * 1.5) {
      yearsRemaining += 0.5;
    }

    return Math.max(1, Math.round(yearsRemaining * 10) / 10);
  }
}
