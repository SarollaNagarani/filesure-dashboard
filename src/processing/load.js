import { processFilings } from './index.js';

// Downloads the raw file. Every failure becomes a readable message.
export async function loadCompanyData(url = `${import.meta.env.BASE_URL}filings.json`) {
  try {
    const response = await fetch(url);
    if (!response.ok) return { error: 'filings.json could not be found.' };
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return { error: 'filings.json is missing or is not valid JSON.' };
    }
    return processFilings(data);
  } catch {
    return { error: 'The data could not be loaded. Check that the app server is running.' };
  }
}