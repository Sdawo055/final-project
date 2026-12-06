import 'server-only'
import { DOMParser } from '@xmldom/xmldom'
import { createRequire } from 'node:module'
import { PDFParse } from 'pdf-parse'
import mammoth from 'mammoth'
import WordExtractor from 'word-extractor'
import * as yauzl from 'yauzl'

const MAX_XML_BYTES = 4 * 1024 * 1024
const MAX_EXTRACTED_CHARACTERS = 60_000
const require = createRequire(`${process.cwd()}/package.json`)
type RtfNode = { value?: string; content?: RtfNode[] }

const parseRtf = require('rtf-parser') as {
  string: (input: string, callback: (error: Error | null, document?: { content?: RtfNode[] }) => void) => void
}

export class ResumeParseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ResumeParseError'
  }
}

function hasZipSignature(buffer: Buffer) {
  return buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b
    && [0x03, 0x05, 0x07].includes(buffer[2])
    && [0x04, 0x06, 0x08].includes(buffer[3])
}

function validateFileSignature(buffer: Buffer, extension: string) {
  if (extension === 'pdf' && !buffer.subarray(0, 1024).includes(Buffer.from('%PDF-'))) {
    throw new ResumeParseError('This file does not appear to be a valid PDF. Re-export it as a PDF and try again.')
  }

  if (extension === 'doc' && !buffer.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]))) {
    throw new ResumeParseError('This file does not appear to be a valid Word .doc document. Re-export it as .doc and try again.')
  }

  if ((extension === 'docx' || extension === 'odt') && !hasZipSignature(buffer)) {
    throw new ResumeParseError(`This file does not appear to be a valid .${extension} document. Re-export it and try again.`)
  }

  if (extension === 'rtf' && !/^\s*{\\rtf/i.test(buffer.toString('latin1', 0, Math.min(buffer.length, 32)))) {
    throw new ResumeParseError('This file does not appear to be a valid RTF document. Re-export it as .rtf and try again.')
  }

  if (extension === 'txt' && buffer.includes(0)) {
    throw new ResumeParseError('This .txt file contains binary data. Save the resume as plain UTF-8 text and try again.')
  }
}

function normalizeText(value: string) {
  return value
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\t ]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, MAX_EXTRACTED_CHARACTERS)
}

function validateDocxArchive(buffer: Buffer) {
  return new Promise<void>((resolve, reject) => {
    yauzl.fromBuffer(buffer, { lazyEntries: true, validateEntrySizes: true }, (openError, archive) => {
      if (openError || !archive) {
        reject(new ResumeParseError('This DOCX file could not be opened. Re-save it and try again.'))
        return
      }

      let entryCount = 0
      let totalUncompressedBytes = 0
      let hasContentTypes = false
      let hasWordDocument = false
      let settled = false
      const fail = () => {
        if (settled) return
        settled = true
        archive.close()
        reject(new ResumeParseError('This DOCX contains incomplete or unusually large file parts and could not be processed safely.'))
      }

      archive.on('error', fail)
      archive.on('entry', (entry) => {
        entryCount += 1
        totalUncompressedBytes += entry.uncompressedSize
        if (entryCount > 1_000 || entry.uncompressedSize > MAX_XML_BYTES || totalUncompressedBytes > 16 * 1024 * 1024) {
          fail()
          return
        }
        if (entry.fileName === '[Content_Types].xml') hasContentTypes = true
        if (entry.fileName === 'word/document.xml') hasWordDocument = true
        archive.readEntry()
      })
      archive.on('end', () => {
        if (settled) return
        settled = true
        if (!hasContentTypes || !hasWordDocument) {
          reject(new ResumeParseError('This is not a complete Word DOCX document. Re-save it and try again.'))
          return
        }
        resolve()
      })
      archive.readEntry()
    })
  })
}

function readOdtEntries(buffer: Buffer) {
  return new Promise<{ mimeType: string; contentXml: string }>((resolve, reject) => {
    yauzl.fromBuffer(buffer, { lazyEntries: true, validateEntrySizes: true }, (openError, archive) => {
      if (openError || !archive) {
        reject(new ResumeParseError('This ODT file could not be opened. Re-save it from LibreOffice or Word and try again.'))
        return
      }

      let entryCount = 0
      let settled = false
      let mimeType = ''
      let contentXml = ''

      const fail = (error: Error) => {
        if (settled) return
        settled = true
        archive.close()
        reject(error)
      }

      archive.on('error', (error) => fail(new ResumeParseError(error.message)))
      archive.on('entry', (entry) => {
        entryCount += 1
        if (entryCount > 1_000) {
          fail(new ResumeParseError('This ODT file contains too many parts to safely process.'))
          return
        }

        const isMimeType = entry.fileName === 'mimetype'
        const isContent = entry.fileName === 'content.xml'
        if (!isMimeType && !isContent) {
          archive.readEntry()
          return
        }

        if (entry.uncompressedSize > MAX_XML_BYTES) {
          fail(new ResumeParseError('The text in this ODT file is too large to process safely.'))
          return
        }

        archive.openReadStream(entry, (streamError, stream) => {
          if (streamError || !stream) {
            fail(new ResumeParseError('This ODT file could not be read. Re-save it and try again.'))
            return
          }

          const chunks: Buffer[] = []
          let bytesRead = 0
          stream.on('data', (chunk: Buffer) => {
            bytesRead += chunk.length
            if (bytesRead > MAX_XML_BYTES) {
              stream.destroy()
              fail(new ResumeParseError('The text in this ODT file is too large to process safely.'))
              return
            }
            chunks.push(chunk)
          })
          stream.on('error', () => fail(new ResumeParseError('This ODT file could not be read. Re-save it and try again.')))
          stream.on('end', () => {
            const content = Buffer.concat(chunks).toString('utf8')
            if (isMimeType) mimeType = content.trim()
            if (isContent) contentXml = content
            if (settled) return
            archive.readEntry()
          })
        })
      })
      archive.on('end', () => {
        if (settled) return
        settled = true
        if (mimeType !== 'application/vnd.oasis.opendocument.text' || !contentXml) {
          reject(new ResumeParseError('This file is not a readable OpenDocument text file. Re-save it as .odt and try again.'))
          return
        }
        resolve({ mimeType, contentXml })
      })
      archive.readEntry()
    })
  })
}

async function extractOdtText(buffer: Buffer) {
  const { contentXml } = await readOdtEntries(buffer)
  const document = new DOMParser().parseFromString(contentXml, 'application/xml')
  const blocks = Array.from(document.getElementsByTagName('*'))
    .filter((node) => ['p', 'h'].includes(node.nodeName.split(':').pop() ?? ''))
    .map((node) => node.textContent ?? '')
    .filter(Boolean)

  return blocks.join('\n')
}

async function extractPdfText(buffer: Buffer) {
  const parser = new PDFParse({ data: buffer })
  try {
    const result = await parser.getText()
    return result.text
  } finally {
    await parser.destroy()
  }
}

async function extractDocText(buffer: Buffer) {
  const document = await new WordExtractor().extract(buffer)
  return document.getBody()
}

async function extractRtfText(buffer: Buffer) {
  return new Promise<string>((resolve, reject) => {
    parseRtf.string(buffer.toString('latin1'), (error, document) => {
      if (error || !document) {
        reject(error ?? new Error('No RTF document was produced.'))
        return
      }
      const readNodes = (nodes: RtfNode[]): string => nodes.map((node) => node.value ?? (node.content ? readNodes(node.content) : '')).join('')
      resolve(readNodes(document.content ?? []))
    })
  })
}

export async function extractResumeText(buffer: Buffer, extension: string) {
  validateFileSignature(buffer, extension)

  try {
    let text: string
    switch (extension) {
      case 'pdf':
        text = await extractPdfText(buffer)
        break
      case 'doc':
        text = await extractDocText(buffer)
        break
      case 'docx': {
        await validateDocxArchive(buffer)
        const result = await mammoth.extractRawText({ buffer })
        text = result.value
        break
      }
      case 'txt':
        text = new TextDecoder('utf-8', { fatal: true }).decode(buffer)
        break
      case 'rtf':
        text = await extractRtfText(buffer)
        break
      case 'odt':
        text = await extractOdtText(buffer)
        break
      default:
        throw new ResumeParseError('Choose a PDF, DOC, DOCX, TXT, RTF, or ODT resume.')
    }

    const normalizedText = normalizeText(text)
    if (!normalizedText) {
      throw new ResumeParseError('No readable text was found. If this is a scanned PDF, save a text-based copy and upload it again.')
    }
    return normalizedText
  } catch (error) {
    if (error instanceof ResumeParseError) throw error
    throw new ResumeParseError('We could not read this resume. Check that the file is not damaged or password-protected, then try a fresh export.')
  }
}
