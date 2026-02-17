# Generatore Codice Fiscale

An interactive web application for generating Italian fiscal codes (Codice Fiscale) according to official regulations. Built with React, TypeScript, and Vite.

## 📋 Overview

This project provides a user-friendly interface to generate valid Italian fiscal codes (Codice Fiscale) based on personal information including name, surname, date of birth, gender, and municipality of birth. The application implements the official Italian fiscal code algorithm and validates against comprehensive lists of Italian surnames, names, and municipalities.

## ✨ Features

- **Interactive Form**: User-friendly interface for entering or randomizing personal data
- **Randomizer**: Generate random valid Italian names, surnames, birth dates, and municipalities
- **Official Data**: Validates against official lists of Italian cities and their cadastral codes
- **Accurate Calculation**: Implements the complete Italian fiscal code algorithm including:
  - Consonant and vowel extraction
  - Month encoding
  - Gender-based date encoding
  - Check character calculation
- **Real-time Results**: Display formatted fiscal codes with all input details
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🛠️ Technologies

- **React** ^19.2.4 - UI framework
- **TypeScript** ~5.8.2 - Type safety
- **Vite** ^6.2.0 - Fast build tool
- **Node.js** - Runtime environment

## 📦 Installation

```bash
npm install
```

## 🚀 Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 🏗️ Building

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## 📂 Project Structure

```
generatore-codice-fiscale-pa/
├── App.tsx                      # Main application component
├── index.tsx                    # React entry point
├── types.ts                     # TypeScript type definitions
├── vite.config.ts               # Vite configuration
├── tsconfig.json                # TypeScript configuration
├── package.json                 # Project dependencies
├── metadata.json                # Application metadata
├── index.html                   # HTML entry point
├── README.md                    # This file
└── services/
    └── fiscalCodeService.ts     # Fiscal code calculation and data fetching
```

## 🔍 How It Works

### Fiscal Code Algorithm

The Italian fiscal code consists of 16 characters:
1. **3 characters** from surname (consonants + vowels)
2. **3 characters** from first name (consonants + vowels, special handling for 4+ consonants)
3. **2 digits** from birth year
4. **1 character** from birth month (encoded: A-T)
5. **2 digits** from birth day (women: +40)
6. **4 characters** from municipality cadastral code
7. **1 character** check digit (calculated using modulo-26)

### Data Sources

The application fetches real-time data from official sources:
- **Surnames**: Italian surnames list
- **Names**: Italian given names list
- **Municipalities**: Complete list of Italian cities with provincial codes and cadastral codes

## 📝 Form Fields

- **Nome** (Name): Italian first name
- **Cognome** (Surname): Italian surname
- **Data di Nascita** (Birth Date): Date in YYYY-MM-DD format
- **Sesso** (Gender): Male (M) or Female (F)
- **Comune** (Municipality): Italian city of birth with search autocomplete

## 💡 Usage Example

1. Enter or randomize personal information
2. Select a birth municipality from the autocomplete dropdown
3. Click "Genera Codice Fiscale" to generate the fiscal code
4. View the formatted result with all details
5. Use "Reset" to clear the form and start over

## 🔗 API References

External data is fetched from:
- `https://raw.githubusercontent.com/Max1234-Ita/Liste/refs/heads/main/cognomi.txt`
- `https://raw.githubusercontent.com/Max1234-Ita/Liste/refs/heads/main/nomi_italiani.txt`
- `https://raw.githubusercontent.com/Max1234-Ita/Liste/refs/heads/main/listacomuni.txt`
