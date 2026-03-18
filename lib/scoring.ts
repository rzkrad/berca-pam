// Scoring calculation utilities

export function calculateTPSAverage(evalData: {
  technical_fit?: number | null;
  implementation_complexity?: number | null;
  learning_effort?: number | null;
  principal_support?: number | null;
  legal_tkdn: boolean;
  legal_iso: boolean;
  legal_pci_dss: boolean;
  legal_soc2: boolean;
  legal_gdpr: boolean;
}): number {
  const coreScores = [
    evalData.technical_fit || 0,
    evalData.implementation_complexity || 0,
    evalData.learning_effort || 0,
    evalData.principal_support || 0,
  ].filter(s => s > 0);

  if (coreScores.length === 0) return 0;
  const coreAverage = coreScores.reduce((a, b) => a + b, 0) / coreScores.length;

  const legalCount = [
    evalData.legal_tkdn,
    evalData.legal_iso,
    evalData.legal_pci_dss,
    evalData.legal_soc2,
    evalData.legal_gdpr,
  ].filter(Boolean).length;

  const legalScore = Math.max(1, legalCount);
  const normalizedLegalScore = Math.min(5, legalScore);

  return Math.round(((coreAverage * 0.8) + (normalizedLegalScore * 0.2)) * 100) / 100;
}

export function calculateAverage(scores: (number | null | undefined)[]): number {
  const validScores = scores.filter((s): s is number => s !== null && s !== undefined && s > 0);
  if (validScores.length === 0) return 0;
  return Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length * 100) / 100;
}

export function calculateWeightedFinalScore(tps: number, ps: number, sales: number): number {
  return Math.round(((sales * 0.40) + (tps * 0.30) + (ps * 0.30)) * 100) / 100;
}

export function getDecisionStatus(score: number): string {
  if (score >= 4) return 'ACQUIRE & INVEST';
  if (score >= 3) return 'SELECTIVE';
  if (score >= 2) return 'OPPORTUNISTIC';
  return 'REJECT';
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'ACQUIRE & INVEST': return 'bg-green-100 text-green-800';
    case 'SELECTIVE': return 'bg-blue-100 text-blue-800';
    case 'OPPORTUNISTIC': return 'bg-yellow-100 text-yellow-800';
    case 'REJECT': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
}
