
import { City, Gender } from '../types';

const MONTH_CODES: Record<number, string> = {
  1: 'A', 2: 'B', 3: 'C', 4: 'D', 5: 'E', 6: 'H',
  7: 'L', 8: 'M', 9: 'P', 10: 'R', 11: 'S', 12: 'T'
};

const ODD_TABLE: Record<string, number> = {
  '0': 1, '1': 0, '2': 5, '3': 7, '4': 9, '5': 13, '6': 15, '7': 17, '8': 19, '9': 21,
  'A': 1, 'B': 0, 'C': 5, 'D': 7, 'E': 9, 'F': 13, 'G': 15, 'H': 17, 'I': 19, 'J': 21,
  'K': 2, 'L': 4, 'M': 18, 'N': 20, 'O': 11, 'P': 3, 'Q': 6, 'R': 8, 'S': 12, 'T': 14,
  'U': 16, 'V': 10, 'W': 22, 'X': 25, 'Y': 24, 'Z': 23
};

const EVEN_TABLE: Record<string, number> = {
  '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
  'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4, 'F': 5, 'G': 6, 'H': 7, 'I': 8, 'J': 9,
  'K': 10, 'L': 11, 'M': 12, 'N': 13, 'O': 14, 'P': 15, 'Q': 16, 'R': 17, 'S': 18, 'T': 19,
  'U': 20, 'V': 21, 'W': 22, 'X': 23, 'Y': 24, 'Z': 25
};

const CHECK_CHAR_TABLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Extracts specific characters based on Italian Fiscal Code rules
 */
const getCodePart = (str: string, isName: boolean = false): string => {
  const normalized = str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z]/g, '');
  const consonants = normalized.replace(/[AEIOU]/g, '');
  const vowels = normalized.replace(/[^AEIOU]/g, '');

  let part = "";
  if (isName && consonants.length >= 4) {
    // For names, if 4+ consonants, use 1st, 3rd, 4th
    part = consonants[0] + consonants[2] + consonants[3];
  } else {
    // Otherwise just first 3 consonants, then vowels
    part = (consonants + vowels + "XXX").substring(0, 3);
  }
  return part;
};

export const calculateFiscalCode = (
  surname: string,
  name: string,
  dob: string,
  gender: Gender,
  cityCode: string
): string => {
  let cf = "";
  
  // 1. Surname (3 chars)
  cf += getCodePart(surname, false);
  
  // 2. Name (3 chars)
  cf += getCodePart(name, true);

  // 3. Year of birth (2 digits)
  const date = new Date(dob);
  const year = date.getFullYear().toString().slice(-2);
  cf += year;

  // 4. Month (1 char)
  const month = date.getMonth() + 1;
  cf += MONTH_CODES[month];

  // 5. Day & Gender (2 digits)
  let day = date.getDate();
  if (gender === 'F') day += 40;
  cf += day.toString().padStart(2, '0');

  // 6. Cadastral City Code (4 chars)
  cf += cityCode.toUpperCase().padStart(4, 'X');

  // 7. Check Character (1 char)
  let sum = 0;
  for (let i = 0; i < cf.length; i++) {
    const char = cf[i];
    if ((i + 1) % 2 !== 0) {
      // Odd position (1-indexed)
      sum += ODD_TABLE[char] || 0;
    } else {
      // Even position (1-indexed)
      sum += EVEN_TABLE[char] || 0;
    }
  }
  cf += CHECK_CHAR_TABLE[sum % 26];

  return cf;
};

// --- DATA FETCHING SERVICES ---

export const fetchSurnames = async (): Promise<string[]> => {
  const response = await fetch("https://raw.githubusercontent.com/Max1234-Ita/Liste/refs/heads/main/cognomi.txt");
  const text = await response.text();
  return text.split('\n').map(s => s.trim()).filter(s => s.length > 0);
};

export const fetchNames = async (): Promise<string[]> => {
  const response = await fetch("https://raw.githubusercontent.com/Max1234-Ita/Liste/refs/heads/main/nomi_italiani.txt");
  const text = await response.text();
  return text.split('\n').map(s => s.trim()).filter(s => s.length > 0);
};

export const fetchCities = async (): Promise<City[]> => {
  // Parsing the specific CSV format from the user's provided link
  const response = await fetch("https://raw.githubusercontent.com/Max1234-Ita/Liste/refs/heads/main/listacomuni.txt");
  const text = await response.text();
  // Format: COMUNE;PROVINCIA;CODICE
  return text.split('\n')
    .map(line => {
      const parts = line.split(';');
      if (parts.length >= 3) {
        return {
          nome: parts[1].trim(),
          provincia: parts[2].trim(),
          codice: parts[6].trim()
        };
      }
      return null;
    })
    .filter((c): c is City => c !== null && c.nome !== 'COMUNE');
};
