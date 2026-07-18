/**
 * Software Requirements Database
 * Contains minimum and recommended specs for common engineering/design software
 */

export interface SoftwareRequirement {
  name: string;
  category: 'cad' | 'ml' | 'game_engine' | 'graphics' | 'general';
  minCPU: string; // e.g., "Intel i5 Gen 8" or "Apple M1"
  minRAM: number; // in GB
  minGPU?: string; // optional, e.g., "Intel Iris Xe" or "NVIDIA GTX 1050"
  recommendedCPU: string;
  recommendedRAM: number;
  recommendedGPU?: string;
  notes: string;
}

export const SOFTWARE_REQUIREMENTS: Record<string, SoftwareRequirement> = {
  autocad: {
    name: 'AutoCAD',
    category: 'cad',
    minCPU: 'Intel i5 Gen 7 / AMD Ryzen 5 1600',
    minRAM: 8,
    minGPU: 'Intel HD Graphics 630 / NVIDIA GeForce GTX 960',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 16,
    recommendedGPU: 'NVIDIA RTX 2070 / RTX 3060',
    notes: 'Heavy 3D rendering benefits from dedicated GPU. 2D drafting works on integrated graphics.'
  },

  revit: {
    name: 'Revit',
    category: 'cad',
    minCPU: 'Intel i5 Gen 8 / AMD Ryzen 5 2600',
    minRAM: 16,
    minGPU: 'Intel UHD Graphics 630 / NVIDIA GeForce GTX 1050',
    recommendedCPU: 'Intel i7 Gen 11+ / AMD Ryzen 7 5800X',
    recommendedRAM: 32,
    recommendedGPU: 'NVIDIA RTX 3070 / RTX 4070',
    notes: 'Very demanding for large projects. 32GB RAM strongly recommended for complex models.'
  },

  solidworks: {
    name: 'SolidWorks',
    category: 'cad',
    minCPU: 'Intel i5 Gen 7 / AMD Ryzen 5 1600',
    minRAM: 8,
    minGPU: 'NVIDIA Quadro P620 / RTX A2000',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 16,
    recommendedGPU: 'NVIDIA RTX A4000 / RTX 3080',
    notes: 'Certified graphics cards recommended for stability. Integrated GPU not recommended.'
  },

  matlab: {
    name: 'MATLAB',
    category: 'ml',
    minCPU: 'Intel i5 Gen 6 / AMD Ryzen 5 1600',
    minRAM: 4,
    minGPU: 'None (CPU-based)',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 16,
    recommendedGPU: 'NVIDIA RTX 2070+ (for GPU acceleration)',
    notes: 'GPU optional but accelerates matrix operations. Parallel Computing Toolbox requires CUDA-capable GPU.'
  },

  tensorflow: {
    name: 'TensorFlow',
    category: 'ml',
    minCPU: 'Intel i5 Gen 6 / AMD Ryzen 5 1600',
    minRAM: 8,
    minGPU: 'None (CPU-based, slow)',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 16,
    recommendedGPU: 'NVIDIA RTX 2070+ / RTX 3060+',
    notes: 'CUDA-capable GPU strongly recommended for training. CPU training is very slow for large models.'
  },

  pytorch: {
    name: 'PyTorch',
    category: 'ml',
    minCPU: 'Intel i5 Gen 6 / AMD Ryzen 5 1600',
    minRAM: 8,
    minGPU: 'None (CPU-based, slow)',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 16,
    recommendedGPU: 'NVIDIA RTX 2070+ / RTX 3060+',
    notes: 'GPU acceleration via CUDA. Apple Silicon (M1/M2/M3) supported via Metal Performance Shaders.'
  },

  unity: {
    name: 'Unity',
    category: 'game_engine',
    minCPU: 'Intel i5 Gen 6 / AMD Ryzen 5 1600',
    minRAM: 4,
    minGPU: 'Intel HD Graphics 530 / NVIDIA GeForce GTX 960',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 16,
    recommendedGPU: 'NVIDIA RTX 2070 / RTX 3060+',
    notes: 'Editor runs on integrated GPU but dedicated GPU recommended for real-time preview. VR development needs high-end GPU.'
  },

  unreal_engine: {
    name: 'Unreal Engine',
    category: 'game_engine',
    minCPU: 'Intel i7 Gen 8 / AMD Ryzen 7 2700X',
    minRAM: 16,
    minGPU: 'NVIDIA RTX 2070 / RTX 3060',
    recommendedCPU: 'Intel i9 Gen 11+ / AMD Ryzen 9 5900X',
    recommendedRAM: 32,
    recommendedGPU: 'NVIDIA RTX 3080 / RTX 4090',
    notes: 'Very demanding. Real-time ray-tracing requires high-end GPU. 32GB RAM recommended for large projects.'
  },

  blender: {
    name: 'Blender',
    category: 'graphics',
    minCPU: 'Intel i5 Gen 6 / AMD Ryzen 5 1600',
    minRAM: 8,
    minGPU: 'Intel HD Graphics 530 / NVIDIA GeForce GTX 960',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 16,
    recommendedGPU: 'NVIDIA RTX 2070+ / RTX 3060+',
    notes: 'CUDA/OptiX rendering much faster than CPU. Cycles renderer benefits from GPU acceleration.'
  },

  adobe_premiere: {
    name: 'Adobe Premiere Pro',
    category: 'graphics',
    minCPU: 'Intel i5 Gen 8 / AMD Ryzen 5 2600',
    minRAM: 8,
    minGPU: 'NVIDIA GeForce GTX 1050 / AMD Radeon RX 560',
    recommendedCPU: 'Intel i7 Gen 11+ / AMD Ryzen 7 5800X',
    recommendedRAM: 16,
    recommendedGPU: 'NVIDIA RTX 2070+ / RTX 3060+',
    notes: '4K editing requires high-end GPU. GPU acceleration via CUDA/OpenCL essential for smooth playback.'
  },

  photoshop: {
    name: 'Adobe Photoshop',
    category: 'graphics',
    minCPU: 'Intel i5 Gen 6 / AMD Ryzen 5 1600',
    minRAM: 4,
    minGPU: 'Intel HD Graphics 530 / NVIDIA GeForce GTX 960',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 16,
    recommendedGPU: 'NVIDIA RTX 2070 / RTX 3060',
    notes: 'GPU acceleration speeds up filters and AI features. Works on integrated GPU but slower.'
  },

  visual_studio: {
    name: 'Visual Studio',
    category: 'general',
    minCPU: 'Intel i5 Gen 6 / AMD Ryzen 5 1600',
    minRAM: 4,
    minGPU: 'Integrated graphics sufficient',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 8,
    recommendedGPU: 'Integrated graphics sufficient',
    notes: 'Lightweight IDE. GPU not needed. SSD recommended for fast project loading.'
  },

  pycharm: {
    name: 'PyCharm',
    category: 'general',
    minCPU: 'Intel i5 Gen 6 / AMD Ryzen 5 1600',
    minRAM: 4,
    minGPU: 'Integrated graphics sufficient',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 8,
    recommendedGPU: 'Integrated graphics sufficient',
    notes: 'Lightweight IDE. GPU not needed. SSD recommended for fast indexing.'
  },

  docker: {
    name: 'Docker',
    category: 'general',
    minCPU: 'Intel i5 Gen 6 / AMD Ryzen 5 1600',
    minRAM: 4,
    minGPU: 'Integrated graphics sufficient',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 8,
    recommendedGPU: 'Integrated graphics sufficient',
    notes: 'Virtualization overhead. More CPU cores beneficial. GPU not needed for Docker itself.'
  },

  cuda: {
    name: 'CUDA Toolkit',
    category: 'general',
    minCPU: 'Intel i5 Gen 6 / AMD Ryzen 5 1600',
    minRAM: 2,
    minGPU: 'NVIDIA GeForce GTX 750',
    recommendedCPU: 'Intel i7 Gen 10+ / AMD Ryzen 7 3700X',
    recommendedRAM: 8,
    recommendedGPU: 'NVIDIA RTX 2070+ / RTX 3060+',
    notes: 'Requires NVIDIA GPU with compute capability 3.0+. Not compatible with AMD or Intel Arc GPUs.'
  }
};

/**
 * Get software requirements by name (case-insensitive)
 */
export function getSoftwareRequirements(softwareName: string): SoftwareRequirement | null {
  const normalized = softwareName.toLowerCase().replace(/\s+/g, '_');
  return SOFTWARE_REQUIREMENTS[normalized] || null;
}

/**
 * List all available software
 */
export function listAvailableSoftware(): string[] {
  return Object.values(SOFTWARE_REQUIREMENTS).map(s => s.name);
}
