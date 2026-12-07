import { extractResumeText, ResumeParseError } from '@/lib/resume-parser'
import { saveUploadedResume } from '@/lib/onboarding-profile'

export const runtime = 'nodejs'
export const maxDuration = 30

const maxUploadBytes = 4 * 1024 * 1024
const supportedExtensions = new Set(['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'])

export async function POST(request: Request) {
  const declaredLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(declaredLength) && declaredLength > maxUploadBytes + 64 * 1024) {
    return Response.json({ error: 'Resume files must be 4 MB or smaller.' }, { status: 413 })
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return Response.json({ error: 'Choose a resume file and try again.' }, { status: 400 })
  }

  const file = formData.get('resume')
  if (!(file instanceof File)) {
    return Response.json({ error: 'Choose a resume file to upload.' }, { status: 400 })
  }

  if (!file.size) {
    return Response.json({ error: 'This file is empty. Choose a resume with readable text.' }, { status: 400 })
  }
  if (file.size > maxUploadBytes) {
    return Response.json({ error: 'Resume files must be 4 MB or smaller.' }, { status: 413 })
  }

  const safeFilename = file.name.replace(/\\/g, '/').split('/').pop()?.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 255) ?? ''
  const extension = safeFilename.split('.').pop()?.toLowerCase() ?? ''
  if (!supportedExtensions.has(extension)) {
    return Response.json({ error: 'Unsupported file type. Choose a PDF, DOC, DOCX, TXT, RTF, or ODT resume.' }, { status: 415 })
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    const text = await extractResumeText(buffer, extension)
    const recognizedSkills = await saveUploadedResume(safeFilename, text)
    return Response.json({ filename: safeFilename, charactersRead: text.length, recognizedSkills })
  } catch (error) {
    if (error instanceof ResumeParseError) {
      return Response.json({ error: error.message }, { status: 422 })
    }
    return Response.json({ error: 'We could not save this resume just now. Please try again.' }, { status: 500 })
  }
}
