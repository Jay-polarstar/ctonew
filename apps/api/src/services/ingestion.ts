import pdfParse from 'pdf-parse'
import axios from 'axios'

export interface IngestedDocument {
  content: string
  metadata: {
    pageCount?: number
    source: 'upload' | 'url'
  }
}

export async function extractFromBuffer (
  buffer: Buffer,
  type: 'pdf' | 'txt'
): Promise<IngestedDocument> {
  switch (type) {
    case 'txt':
      return {
        content: normalizeText(buffer.toString('utf-8')),
        metadata: { source: 'upload' }
      }

    case 'pdf': {
      const data = await pdfParse(buffer)
      return {
        content: normalizeText(data.text),
        metadata: {
          pageCount: data.numpages,
          source: 'upload'
        }
      }
    }

    default: {
      const exhaustiveCheck: never = type
      throw new Error(`Unsupported file type: ${String(exhaustiveCheck)}`)
    }
  }
}

export async function downloadAndExtract (
  url: string,
  type: 'pdf' | 'txt'
): Promise<IngestedDocument> {
  const response = await axios.get(url, {
    responseType: type === 'pdf' ? 'arraybuffer' : 'text',
    timeout: 30000
  })

  switch (type) {
    case 'txt':
      return {
        content: normalizeText(response.data as string),
        metadata: { source: 'url' }
      }

    case 'pdf': {
      const data = await pdfParse(Buffer.from(response.data as ArrayBuffer))
      return {
        content: normalizeText(data.text),
        metadata: {
          pageCount: data.numpages,
          source: 'url'
        }
      }
    }

    default: {
      const exhaustiveCheck: never = type
      throw new Error(`Unsupported type: ${String(exhaustiveCheck)}`)
    }
  }
}

function normalizeText (raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/ +/g, ' ')
    .trim()
}
