export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
    try {
        const auth = await authenticateRequest(request)
        if ('error' in auth)
            return NextResponse.json({ error: auth.error }, { status: auth.status })

        const formData = await request.formData()
        const file = formData.get('file') as File | null

        if (!file) {
            return NextResponse.json({ error: 'Nenhum arquivo enviado' }, { status: 400 })
        }

        const uploadDir = path.join(process.cwd(), 'public', 'uploads')
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true })
        }

        const buffer = Buffer.from(await file.arrayBuffer())
        const fileExtension = path.extname(file.name)
        const fileName = `${Date.now()}-${file.name.replace(/\s/g, '_')}`
        const filePath = path.join(uploadDir, fileName)

        fs.writeFileSync(filePath, buffer)

        const fileUrl = `/uploads/${fileName}`

        return NextResponse.json({
            url: fileUrl,
            name: file.name,
            type: file.type,
            size: file.size
        })
    } catch (error) {
        const { error: msg, status } = handleError(error)
        return NextResponse.json({ error: msg }, { status })
    }
}
