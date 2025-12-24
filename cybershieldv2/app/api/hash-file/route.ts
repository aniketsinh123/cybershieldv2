import { NextResponse } from "next/server"
import crypto from "crypto"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const hashes = {
      md5: crypto.createHash("md5").update(buffer).digest("hex"),
      sha1: crypto.createHash("sha1").update(buffer).digest("hex"),
      sha256: crypto.createHash("sha256").update(buffer).digest("hex"),
      sha512: crypto.createHash("sha512").update(buffer).digest("hex"),
    }

    return NextResponse.json({
      hashes,
      filename: file.name,
      size: file.size,
    })
  } catch (error) {
    console.error("File hash calculation error:", error)
    return NextResponse.json({ error: "Failed to calculate file hash" }, { status: 500 })
  }
}
