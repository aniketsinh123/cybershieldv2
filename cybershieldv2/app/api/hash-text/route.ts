import { NextResponse } from "next/server"
import crypto from "crypto"

export async function POST(request: Request) {
  try {
    const { text } = await request.json()

    if (!text) {
      return NextResponse.json({ error: "Missing text" }, { status: 400 })
    }

    const hashes = {
      md5: crypto.createHash("md5").update(text).digest("hex"),
      sha1: crypto.createHash("sha1").update(text).digest("hex"),
      sha256: crypto.createHash("sha256").update(text).digest("hex"),
      sha512: crypto.createHash("sha512").update(text).digest("hex"),
    }

    return NextResponse.json({
      hashes,
    })
  } catch (error) {
    console.error("Hash calculation error:", error)
    return NextResponse.json({ error: "Failed to calculate hash" }, { status: 500 })
  }
}
