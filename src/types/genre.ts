export type GenreId =
  | 'blues'
  | 'classical'
  | 'country'
  | 'disco'
  | 'hiphop'
  | 'jazz'
  | 'metal'
  | 'pop'
  | 'reggae'
  | 'rock';

export interface GenreInfo {
  id: GenreId;
  name: string;
  color: string;
  accentHex: string;
  iconName: string;
  tagline: string;
  description: string;
  typicalBPM: number;
  prominentInstruments: string[];
  spectralCharacteristics: {
    lowFreqEnergy: number; // 0-1
    midFreqEnergy: number;
    highFreqEnergy: number;
    spectralCentroidHz: number;
    harmonicPercussiveRatio: number;
  };
  sampleDescription: string;
}

export interface AcousticFeatures {
  durationSeconds: number;
  sampleRate: number;
  tempoBPM: number;
  spectralCentroidHz: number;
  spectralRolloffHz: number;
  zeroCrossingRate: number;
  rmsEnergy: number;
  harmonicEnergy: number;
  percussiveEnergy: number;
  dynamicRangeDB: number;
  spectralFlatness: number;
}

export interface GenreConfidence {
  genre: GenreId;
  name: string;
  confidence: number; // 0 to 1
  rank: number;
  color: string;
}

export interface ClassificationResult {
  predictedGenre: GenreId;
  confidence: number; // 0 to 1
  allConfidences: GenreConfidence[];
  inferenceTimeMs: number;
  features: AcousticFeatures;
  modelName: string;
  timestamp: string;
  spectrogramMatrix?: number[][]; // 128 mel bands x N time frames
  confidenceThreshold: number; // e.g. 0.85
  meetsThreshold: boolean; // confidence >= confidenceThreshold
  confidenceMargin: number; // confidence - confidenceThreshold
  lowConfidenceReason?: string;
}

export interface CNNLayerInfo {
  id: string;
  name: string;
  type: 'Input' | 'Conv2D' | 'BatchNorm' | 'Activation' | 'MaxPool2D' | 'Dropout' | 'Dense' | 'Softmax';
  outputShape: string;
  parameters: number;
  receptiveField?: string;
  activation?: string;
  description: string;
  featureMapSample?: number[][];
}

export interface BenchmarkModel {
  id: string;
  name: string;
  architecture: string;
  accuracy: number;
  f1Score: number;
  loss: number;
  inferenceLatencyMs: number;
  parameterCount: string;
  modelSizeMB: number;
  bestFor: string;
}

export interface TrainingEpochData {
  epoch: number;
  trainLoss: number;
  valLoss: number;
  trainAcc: number;
  valAcc: number;
}

export interface ConfusionMatrixRow {
  genre: GenreId;
  predictions: Record<GenreId, number>; // count out of 100
}
