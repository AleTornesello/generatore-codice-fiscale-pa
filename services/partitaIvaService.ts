
/**
 * Italian VAT Number (Partita IVA) Generator
 * Rules:
 * - 11 digits
 * - First 7: identification number
 * - Next 3: provincial code (001-110, or special codes)
 * - Last: check digit (Luhn-like algorithm)
 */

const PROVINCE_CODES = [
    '001', '035', '069', '002', '036', '070', '003', '037', '071', '004', '038', '072', '005', '039', '073', '006', 
    '040', '074', '007', '041', '075', '008', '042', '076', '009', '043', '077', '010', '044', '078', '011', '045', 
    '079', '012', '046', '080', '013', '047', '081', '014', '048', '082', '015', '049', '083', '016', '050', '084', 
    '017', '051', '085', '018', '052', '086', '019', '053', '087', '020', '054', '088', '021', '055', '089', '022', 
    '056', '090', '023', '057', '091', '024', '058', '092', '025', '059', '093', '026', '060', '094', '027', '061', 
    '095', '028', '062', '096', '029', '063', '097', '030', '064', '098', '031', '065', '099', '032', '066', '100', 
    '033', '067', '120', '034', '068', '121', '999', '888'
];

export const generatePartitaIva = (forcedProvince?: string): { pi: string, province: string } => {
    const province = forcedProvince || PROVINCE_CODES[Math.floor(Math.random() * PROVINCE_CODES.length)];

    // Generate first 7 random digits
    let base = "";
    for (let i = 0; i < 7; i++) {
        base += Math.floor(Math.random() * 10).toString();
    }

    const piWithoutCheck = base + province;

    // Calculate check digit
    let sum = 0;
    for (let i = 0; i < 10; i++) {
        let n = parseInt(piWithoutCheck[i]);
        if ((i + 1) % 2 === 0) {
            // Even position (2nd, 4th...)
            n *= 2;
            if (n > 9) n -= 9;
        }
        sum += n;
    }

    const checkDigit = (10 - (sum % 10)) % 10;

    return {
        pi: piWithoutCheck + checkDigit.toString(),
        province: province
    };
};

export const getProvinceName = (code: string): string => {
    const map: Record<string, string> = {
        '001': 'Torino', '035': 'Reggio Emilia', '069': 'Chieti',
        '002': 'Vercelli-Biella', '036': 'Modena', '070': 'Campobasso',
        '003': 'Novara-Verbania', '037': 'Bologna', '071': 'Foggia',
        '004': 'Cuneo', '038': 'Ferrara', '072': 'Bari',
        '005': 'Asti', '039': 'Ravenna', '073': 'Taranto',
        '006': 'Alessandria', '040': 'Forlì-Rimini', '074': 'Brindisi',
        '007': 'Aosta', '041': 'Pesaro', '075': 'Lecce',
        '008': 'Imperia', '042': 'Ancona', '076': 'Potenza',
        '009': 'Savona', '043': 'Macerata', '077': 'Matera',
        '010': 'Genova', '044': 'Ascoli Piceno', '078': 'Cosenza',
        '011': 'La Spezia', '045': 'Massa Carrara', '079': 'CZ-KR-VV',
        '012': 'Varese', '046': 'Lucca', '080': 'Reggio Calabria',
        '013': 'Como-Lecco', '047': 'Pistoia', '081': 'Trapani',
        '014': 'Sondrio', '048': 'Firenze', '082': 'Palermo',
        '015': 'Milano-Lodi', '049': 'Livorno', '083': 'Messina',
        '016': 'Bergamo', '050': 'Pisa', '084': 'Agrigento',
        '017': 'Brescia', '051': 'Arezzo', '085': 'Caltanissetta',
        '018': 'Pavia', '052': 'Siena', '086': 'Enna',
        '019': 'Cremona', '053': 'Grosseto', '087': 'Catania',
        '020': 'Mantova', '054': 'Perugia', '088': 'Ragusa',
        '021': 'Bolzano', '055': 'Terni', '089': 'Siracusa',
        '022': 'Trento', '056': 'Viterbo', '090': 'Sassari',
        '023': 'Verona', '057': 'Rieti', '091': 'Nuoro',
        '024': 'Vicenza', '058': 'Roma', '092': 'Cagliari',
        '025': 'Belluno', '059': 'Latina', '093': 'Pordenone',
        '026': 'Treviso', '060': 'Frosinone', '094': 'Isernia',
        '027': 'Venezia', '061': 'Caserta', '095': 'Oristano',
        '028': 'Padova', '062': 'Benevento', '096': 'Milano 2 (Monza)',
        '029': 'Rovigo', '063': 'Napoli', '097': 'Firenze 2 (Prato)',
        '030': 'Udine', '064': 'Avellino', '098': 'Brescia 2',
        '031': 'Gorizia', '065': 'Salerno', '099': 'Genova 2',
        '032': 'Trieste', '066': 'L\'Aquila', '100': 'Roma 2',
        '033': 'Piacenza', '067': 'Teramo', '120': 'Bologna 2',
        '034': 'Parma', '068': 'Pescara', '121': 'Napoli 2',
        '999': 'Soggetti non residenti', '888': 'Soggetti non residenti (altre finalità)',
    };
    return map[code] || `Provincia codice ${code}`;
};
