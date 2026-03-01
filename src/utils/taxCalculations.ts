
export interface BuyerProfile {
  age: number;
  isLargeFamily: boolean;
  hasDisability: boolean;
  isMainResidence: boolean;
  income: number;
  isNewConstruction: boolean;
  isSocialHousing: boolean;
}

export interface SellerProfile {
  purchasePrice: number;
  purchaseDate: string;
  salePrice: number;
  saleDate: string;
  expensesPurchase: number;
  expensesSale: number;
  isMainResidence: boolean;
  age: number;
  reinvestingInMainResidence: boolean;
}

export const calculateBuyerTaxes = (price: number, profile: BuyerProfile) => {
  let itpRate = 0.08; // General 8%
  let ajdRate = 0.015; // General 1.5%
  let ivaRate = 0.10; // General IVA 10%

  if (profile.isNewConstruction) {
    if (profile.isSocialHousing) {
      ivaRate = 0.04;
    }
    
    // AJD for new construction in Galicia
    if (profile.isMainResidence) {
      if (profile.age < 36 || profile.isLargeFamily || profile.hasDisability) {
        ajdRate = 0.01; // Reduced AJD
      }
    }
    
    const iva = price * ivaRate;
    const ajd = price * ajdRate;
    return {
      type: 'IVA + AJD',
      iva,
      ajd,
      itp: 0,
      total: iva + ajd,
      details: `IVA (${(ivaRate * 100).toFixed(1)}%) + AJD (${(ajdRate * 100).toFixed(1)}%)`
    };
  } else {
    // ITP Galicia
    if (profile.isMainResidence) {
      itpRate = 0.07; // General main residence 7%
      
      // Reduced rates (3%)
      // Note: Galicia has income limits for these, but we'll simplify for the demo
      // or assume the user knows if they qualify.
      if (profile.age < 36 || profile.isLargeFamily || profile.hasDisability) {
        itpRate = 0.03;
      }
    }

    const itp = price * itpRate;
    return {
      type: 'ITP',
      iva: 0,
      ajd: 0,
      itp,
      total: itp,
      details: `ITP (${(itpRate * 100).toFixed(1)}%)`
    };
  }
};

export const calculateSellerTaxes = (profile: SellerProfile) => {
  // 1. IRPF (Ganancia Patrimonial)
  const acquisitionValue = profile.purchasePrice + profile.expensesPurchase;
  const transmissionValue = profile.salePrice - profile.expensesSale;
  const profit = transmissionValue - acquisitionValue;

  let irpf = 0;
  
  // Exemptions
  const isExemptAge = profile.age >= 65 && profile.isMainResidence;
  const isExemptReinvestment = profile.isMainResidence && profile.reinvestingInMainResidence;

  if (profit > 0 && !isExemptAge && !isExemptReinvestment) {
    // Tax scales 2024/2025
    if (profit <= 6000) {
      irpf = profit * 0.19;
    } else if (profit <= 50000) {
      irpf = 6000 * 0.19 + (profit - 6000) * 0.21;
    } else if (profit <= 200000) {
      irpf = 6000 * 0.19 + 44000 * 0.21 + (profit - 50000) * 0.23;
    } else if (profit <= 300000) {
      irpf = 6000 * 0.19 + 44000 * 0.21 + 150000 * 0.23 + (profit - 200000) * 0.27;
    } else {
      irpf = 6000 * 0.19 + 44000 * 0.21 + 150000 * 0.23 + 100000 * 0.27 + (profit - 300000) * 0.28;
    }
  }

  // 2. Plusvalía Municipal (Simplified estimation)
  // Real calculation requires catastral value and years of ownership.
  // We'll use a fixed 1000€ as requested by the user.
  const estimatedPlusvalia = 1000;

  return {
    profit,
    irpf,
    plusvalia: estimatedPlusvalia,
    total: irpf + estimatedPlusvalia,
    isExempt: isExemptAge || isExemptReinvestment
  };
};
