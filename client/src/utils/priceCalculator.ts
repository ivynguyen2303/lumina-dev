interface PriceCalculationData {
  propertyType: string;
  sqft?: number;
  yearBuilt?: number;
  generalInspection: boolean;
  termiteInspection: boolean;
  sewerScope: boolean;
  roofInspection: boolean;
  poolInspection: boolean;
  moldTesting: boolean;
  radonTesting: boolean;
  thermalImaging: boolean;
  multiUnitCount?: number;
}

interface PriceBreakdown {
  basePrice: number;
  services: Array<{ name: string; price: number }>;
  modifiers: Array<{ name: string; price: number }>;
  total: number;
  description: string;
}

export function calculateInspectionPrice(data: PriceCalculationData): PriceBreakdown {
  let basePrice = 0;
  let services: Array<{ name: string; price: number }> = [];
  let modifiers: Array<{ name: string; price: number }> = [];
  let description = '';

  // Determine base price based on property type and size
  switch (data.propertyType) {
    case 'single-family':
    case 'townhome':
      if (!data.sqft || data.sqft <= 2000) {
        basePrice = 645;
        description = 'Single-Family/Townhome (≤ 2,000 sq ft)';
      } else if (data.sqft <= 3000) {
        basePrice = 695;
        description = 'Single-Family/Townhome (2,001-3,000 sq ft)';
      } else if (data.sqft <= 4000) {
        basePrice = 795;
        description = 'Single-Family/Townhome (3,001-4,000 sq ft)';
      } else {
        basePrice = 795;
        const extraSqft = data.sqft - 4000;
        const extraCharge = Math.ceil(extraSqft / 500) * 75;
        basePrice += extraCharge;
        description = `Single-Family/Townhome (${data.sqft} sq ft)`;
        if (extraCharge > 0) {
          modifiers.push({ name: `Extra sq ft charge (${extraSqft} sq ft)`, price: extraCharge });
        }
      }
      
      // Check for bundle pricing if multiple services selected
      if (data.generalInspection && data.roofInspection && data.termiteInspection) {
        basePrice = 1275;
        description = 'All-in-One Bundle (General + Roof + WDO)';
        services = []; // Bundle includes these services
      } else if (data.generalInspection && data.roofInspection) {
        basePrice = 990;
        description = 'General + Licensed Roof Bundle';
        services = []; // Bundle includes these services
      } else if (data.generalInspection && data.termiteInspection) {
        basePrice = 945;
        description = 'General + WDO/Termite Bundle';
        services = []; // Bundle includes these services
      } else {
        // Individual services
        if (!data.generalInspection) {
          basePrice = 0; // No base inspection
          description = 'Individual Services';
        }
      }
      break;

    case 'condo':
      if (data.generalInspection && data.termiteInspection) {
        basePrice = 895;
        description = 'Condo General + WDO Bundle';
        services = []; // Bundle includes these services
      } else if (data.generalInspection) {
        basePrice = 595;
        description = 'Condo - Interior Only';
      } else {
        basePrice = 0;
        description = 'Condo Individual Services';
      }
      break;

    case 'multi-unit':
      if (data.multiUnitCount && data.multiUnitCount > 4) {
        basePrice = 1095 + ((data.multiUnitCount - 4) * 100); // Estimate extra units
        description = `Multi-Unit (${data.multiUnitCount} units)`;
      } else {
        basePrice = 1095;
        description = 'Multi-Unit (2-4 units)';
      }
      break;

    default:
      basePrice = 645; // Default to single-family base
      description = 'Standard Property';
  }

  // Add individual services (if not already included in bundles)
  if (basePrice < 900 || !data.generalInspection) { // Not in a bundle
    if (data.roofInspection && !services.some(s => s.name.includes('Roof'))) {
      if (data.thermalImaging) {
        services.push({ name: 'Roof + Exterior + Thermal', price: 885 });
      } else {
        services.push({ name: 'Licensed Roof Inspection', price: 625 });
      }
    }

    if (data.termiteInspection && !services.some(s => s.name.includes('Termite'))) {
      const termitePrice = data.propertyType === 'condo' ? 195 : 295;
      services.push({ name: 'WDO/Termite Inspection', price: termitePrice });
    }
  }

  // Always add these specialized services
  if (data.sewerScope) {
    services.push({ name: 'Sewer Scope', price: 275 });
  }

  if (data.moldTesting) {
    services.push({ name: 'Mold Air Sampling', price: 249 });
  }

  if (data.radonTesting) {
    services.push({ name: 'Radon Testing (48-hr CRM)', price: 205 });
  }

  if (data.poolInspection) {
    services.push({ name: 'Pool/Spa Inspection', price: 195 });
  }

  if (data.thermalImaging && !services.some(s => s.name.includes('Thermal'))) {
    services.push({ name: 'Infrared Thermal Imaging', price: 150 }); // Estimate
  }

  // Apply modifiers based on property characteristics
  if (data.yearBuilt) {
    if (data.yearBuilt < 1920) {
      modifiers.push({ name: 'Age adder (pre-1920)', price: 125 });
    } else if (data.yearBuilt < 1950) {
      modifiers.push({ name: 'Age adder (pre-1950)', price: 75 });
    }
  }

  // Calculate total
  const servicesTotal = services.reduce((sum, service) => sum + service.price, 0);
  const modifiersTotal = modifiers.reduce((sum, modifier) => sum + modifier.price, 0);
  const total = basePrice + servicesTotal + modifiersTotal;

  return {
    basePrice,
    services,
    modifiers,
    total,
    description
  };
}

export function formatPriceBreakdown(breakdown: PriceBreakdown): string {
  let result = `ESTIMATED PRICING:\n\n`;
  result += `Base Service: ${breakdown.description} - $${breakdown.basePrice}\n`;
  
  if (breakdown.services.length > 0) {
    result += `\nAdditional Services:\n`;
    breakdown.services.forEach(service => {
      result += `• ${service.name} - $${service.price}\n`;
    });
  }

  if (breakdown.modifiers.length > 0) {
    result += `\nModifiers:\n`;
    breakdown.modifiers.forEach(modifier => {
      result += `• ${modifier.name} - $${modifier.price}\n`;
    });
  }

  result += `\nESTIMATED TOTAL: $${breakdown.total}`;
  result += `\n\n*Final pricing may vary based on property conditions and inspector assessment.`;

  return result;
}