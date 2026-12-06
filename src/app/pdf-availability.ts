export type PdfAvailability = 'checking' | 'available' | 'missing' | 'error';

export async function checkPdfAvailability(url: string): Promise<PdfAvailability> {
  let response: Response;

  try {
    response = await fetch(url, { method: 'HEAD' });
  } catch {
    return 'error';
  }

  if (response.status === 404) {
    return 'missing';
  }

  return response.ok ? 'available' : 'error';
}
