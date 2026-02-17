
export interface City {
  nome: string;
  provincia: string;
  codice: string;
}

export type Gender = 'M' | 'F';

export interface FormData {
  nome: string;
  cognome: string;
  dataNascita: string;
  sesso: Gender;
  comune: string;
}

export interface CalculationResult {
  codiceFiscale: string;
  nome: string;
  cognome: string;
  dataNascitaFormatted: string;
  comuneFormatted: string;
}
