/**
 * mn-latin-cyrillic — Mongolian Latin (chat-slang / galig) ↔ Cyrillic engine.
 * Pure JavaScript, zero dependencies, works in browsers and Node.js.
 * MIT License © 2026 Khuleqsh
 */

/* ===== 1. УХААЛАГ ТААМАГЛАГЧИЙН ӨГӨГДЛИЙН САН ===== */
export const smartDict = {
    "ymr": "ямар", "yrn": "ер нь", "bl": "бол", "bn": "байна", "bna": "байна",
    "sn": "сайн", "snu": "сайн уу", "bnu": "байна уу", "twan": "тайван",
    "zgr": "зүгээр", "bhk": "байхгүй", "bhgu": "байхгүй", "bga": "байгаа",
    "mdeku": "мэдэхгүй", "mdku": "мэдэхгүй", "mdq": "мэдэхгүй", "ndd": "надад",
    "yhw": "яах вэ", "za": "за", "thh": "тийм", "xxa": "хаха", "hha": "хаха",
    "ugu": "үгүй", "ugui": "үгүй", "tgd": "тэгээд", "tghd": "тэгэхэд",
    "gvl": "гэвэл", "ch": "ч", "shg": "шиг", "mgl": "монгол", "odo": "одоо",
    "yu": "юу", "hn": "хэн", "chmd": "чамаад", "mgdgui": "магадгүй", "hlh": "хэлэх"
};
export const suffixes = {
    "iig": "ийг", "iin": "ийн", "giin": "гийн", "tai": "тай", "tei": "тэй",
    "toi": "той", "gui": "гүй", "ku": "гүй", "aar": "аар", "eer": "ээр",
    "oor": "оор", "uur": "уур", "nd": "нд", "d": "д", "t": "т"
};
const latToCyrMulti = { "sh": "ш", "ch": "ч", "ts": "ц", "kh": "х", "ya": "я", "yu": "ю", "ye": "е", "yo": "ё", "ai": "ай", "ei": "эй", "oi": "ой", "ui": "уй" };
const latToCyrSingle = { "a": "а", "b": "б", "v": "в", "w": "в", "g": "г", "d": "д", "e": "э", "j": "ж", "z": "з", "i": "и", "k": "к", "l": "л", "m": "м", "n": "н", "o": "о", "p": "п", "r": "р", "s": "с", "t": "т", "u": "у", "f": "ф", "h": "х", "c": "ц", "y": "й", "x": "х", "q": "к", "ö": "ө", "ü": "ү" };
const cyrToLatMulti = { "ай": "ai", "эй": "ei", "ой": "oi", "уй": "ui", "ш": "sh", "ч": "ch", "ц": "ts", "я": "ya", "ю": "yu", "е": "ye", "ё": "yo" };
const cyrToLatSingle = { "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "э": "e", "ж": "j", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ф": "f", "х": "h", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "sh", "ъ": "", "ы": "y", "ь": "i", "э": "e", "ю": "yu", "я": "ya", "ө": "ö", "ү": "ü" };

/* ===== 2. УХААЛАГ ХӨРВҮҮЛЭХ АЛГОРИТМ ===== */
export function smartTransliterate(word, dir) {
    if (!word.trim() || !/[a-zA-Zа-яА-ЯөӨүҮ]+/.test(word)) return word;
    let lowerWord = word.toLowerCase();
    let isCap = word[0] === word[0].toUpperCase();
    let out = lowerWord;
    if (dir === 'lat-cyr') {
        if (smartDict[lowerWord]) {
            out = smartDict[lowerWord];
        } else {
            let foundSuffix = false;
            for (const [latSuff, cyrSuff] of Object.entries(suffixes)) {
                if (lowerWord.endsWith(latSuff) && lowerWord.length > latSuff.length + 1) {
                    let root = lowerWord.slice(0, -latSuff.length);
                    let convRoot = basicReplace(root, 'lat-cyr');
                    if (latSuff.includes("ii") && !convRoot.includes("ү") && root.includes("u")) {
                        convRoot = convRoot.replace(/у/g, 'ү');
                    }
                    out = convRoot + cyrSuff;
                    foundSuffix = true;
                    break;
                }
            }
            if (!foundSuffix) {
                out = basicReplace(lowerWord, 'lat-cyr');
                if (out.includes("уг") && out.includes("ий")) out = out.replace(/уг/g, 'үг');
            }
        }
    } else {
        out = basicReplace(lowerWord, 'cyr-lat');
    }
    return isCap ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}
export function basicReplace(text, dir) {
    let result = text;
    if (dir === 'lat-cyr') {
        for (const [l, c] of Object.entries(latToCyrMulti)) result = result.split(l).join(c);
        for (const [l, c] of Object.entries(latToCyrSingle)) result = result.split(l).join(c);
    } else {
        for (const [c, l] of Object.entries(cyrToLatMulti)) result = result.split(c).join(l);
        for (const [c, l] of Object.entries(cyrToLatSingle)) result = result.split(c).join(l);
    }
    return result;
}

/* ===== 3. НИЙТИЙН API ===== */
const SPLIT = /([\s,.?!;:()"«»—-]+)/;

/**
 * Convert a whole text.
 * @param {string} text
 * @param {{direction?: 'lat-cyr'|'cyr-lat', dict?: Record<string,string>}} [options]
 */
export function convert(text, options = {}) {
    if (typeof text !== 'string') throw new TypeError('convert(text): text must be a string');
    const direction = options.direction === 'cyr-lat' ? 'cyr-lat' : 'lat-cyr';
    const dict = options.dict || {};
    return text.split(SPLIT).map(w => {
        if (direction === 'lat-cyr') {
            const hit = dict[w.toLowerCase()];
            if (hit) return hit;
        }
        return smartTransliterate(w, direction);
    }).join('');
}

/** Latin (chat-slang) → Cyrillic. */
export const toCyrillic = (text, dict) => convert(text, { direction: 'lat-cyr', dict });
/** Cyrillic → Latin. */
export const toLatin = text => convert(text, { direction: 'cyr-lat' });

export default { convert, toCyrillic, toLatin, smartTransliterate, basicReplace, smartDict, suffixes };
