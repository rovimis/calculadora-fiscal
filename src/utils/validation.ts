
export const validateSpanishID = (id: string): { isValid: boolean; type: 'DNI' | 'NIE' | 'CIF' | 'Unknown' } => {
  const cleanId = id.trim().toUpperCase();
  
  // DNI: 8 numbers + 1 letter
  const dniRegex = /^[0-9]{8}[TRWAGMYFPDXBNJZSQVHLCKE]$/;
  // NIE: X, Y, Z + 7 numbers + 1 letter
  const nieRegex = /^[XYZ][0-9]{7}[TRWAGMYFPDXBNJZSQVHLCKE]$/;
  
  const letters = 'TRWAGMYFPDXBNJZSQVHLCKE';
  
  if (dniRegex.test(cleanId)) {
    const number = parseInt(cleanId.substring(0, 8), 10);
    const letter = cleanId.charAt(8);
    const expectedLetter = letters.charAt(number % 23);
    return { isValid: letter === expectedLetter, type: 'DNI' };
  }
  
  if (nieRegex.test(cleanId)) {
    let prefix = cleanId.charAt(0);
    let prefixNum = '0';
    if (prefix === 'X') prefixNum = '0';
    if (prefix === 'Y') prefixNum = '1';
    if (prefix === 'Z') prefixNum = '2';
    
    const numberStr = prefixNum + cleanId.substring(1, 8);
    const number = parseInt(numberStr, 10);
    const letter = cleanId.charAt(8);
    const expectedLetter = letters.charAt(number % 23);
    return { isValid: letter === expectedLetter, type: 'NIE' };
  }

  return { isValid: false, type: 'Unknown' };
};
