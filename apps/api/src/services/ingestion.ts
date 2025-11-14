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
  if (type === 'txt') {
    return {
      content: normalizeText(buffer.toString('utf-8')),
      metadata: { source: 'upload' }
    }
  }

  if (type === 'pdf') {
    const data = await pdfParse(buffer)
    return {
      content: normalizeText(data.text),
      metadata: {
        pageCount: data.numpages,
        source: 'upload'
      }
    }
  }

  throw new Error(`Unsupported file type: ${type}`)
}

export async function downloadAndExtract (
  url: string,
  type: 'pdf' | 'txt'
): Promise<IngestedDocument> {
  const response = await axios.get(url, {
    responseType: type === 'pdf' ? 'arraybuffer' : 'text',
    timeout: 30000
  })

  if (type === 'txt') {
    return {
      content: normalizeText(response.data),
      metadata: { source: 'url' }
    }
  }

  if (type === 'pdf') {
    const data = await pdfParse(Buffer.from(response.data))
    return {
      content: normalizeText(data.text),
      metadata: {
        pageCount: data.numpages,
        source: 'url'
      }
    }
  }

  throw new Error(`Unsupported type: ${type}`)
}

function normalizeText (raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/ +/g, ' ')
    .trim()
}
