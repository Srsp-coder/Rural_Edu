// ==========================================================================
// AI Service Abstraction Layer (@huggingface/transformers wrapper)
// Decouples React UI from the underlying HuggingFace local ONNX SLM model engine
// ==========================================================================

import { onnxInferenceEngine } from './onnxInferenceEngine';

export const aiService = {
  getEngineMetadata: () => {
    const status = onnxInferenceEngine.getEngineStatus();
    return {
      modelName: status.modelName,
      provider: '@huggingface/transformers (100% Offline)',
      sizeOnDisk: '~60 MB (Quantized INT8 Local ONNX)',
      deviceAcceleration: status.backend,
      status: 'Ready (Zero Internet Needed)'
    };
  },

  getEngineStatus: () => {
    return onnxInferenceEngine.getEngineStatus();
  },

  askOfflineTutor: async ({ prompt, subjectId, language = 'English', onChunk }) => {
    return await onnxInferenceEngine.generateResponse({
      prompt,
      subjectContext: subjectId || 'general',
      language,
      onChunk
    });
  }
};
