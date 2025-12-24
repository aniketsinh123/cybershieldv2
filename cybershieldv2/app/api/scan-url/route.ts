import { type NextRequest, NextResponse } from "next/server"

// Helper functions from the Python code
function isIpAddress(url: string): boolean {
  const ipPattern = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/
  return ipPattern.test(url)
}

function hasSuspiciousKeywords(url: string): boolean {
  const keywords = ["login", "verify", "update", "secure", "account", "signin", "password", "banking"]
  return keywords.some((keyword) => url.toLowerCase().includes(keyword))
}

function hasUnusualTld(url: string): boolean {
  const suspiciousTlds = [".xyz", ".zip", ".top", ".loan", ".click", ".tk", ".ml", ".ga", ".cf"]
  return suspiciousTlds.some((tld) => url.toLowerCase().endsWith(tld))
}

function isUrlShortened(url: string): boolean {
  const shorteningServices = ["bit.ly", "t.co", "tinyurl.com", "goo.gl", "ow.ly", "is.gd"]
  return shorteningServices.some((service) => url.toLowerCase().includes(service))
}

function hasExcessiveSubdomains(url: string): boolean {
  try {
    const hostname = new URL(url).hostname
    const parts = hostname.split(".")
    return parts.length > 4
  } catch {
    return false
  }
}

function calculatePhishingScore(url: string): { score: number; details: string[] } {
  let score = 0
  const details: string[] = []

  if (isIpAddress(url)) {
    score += 25
    details.push("URL uses IP address instead of domain name")
  }

  if (hasSuspiciousKeywords(url)) {
    score += 20
    details.push("Contains phishing-related keywords (login, verify, secure, etc.)")
  }

  if (hasUnusualTld(url)) {
    score += 20
    details.push("Uses suspicious top-level domain (.xyz, .zip, .top, etc.)")
  }

  if (isUrlShortened(url)) {
    score += 15
    details.push("Shortened URL detected - may hide malicious destination")
  }

  if (hasExcessiveSubdomains(url)) {
    score += 10
    details.push("Excessive subdomains detected")
  }

  if (url.includes("@")) {
    score += 15
    details.push("URL contains @ symbol - possible obfuscation technique")
  }

  return { score, details }
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    // Validate URL format
    let targetUrl = url.trim()
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = `http://${targetUrl}`
    }

    const { score, details } = calculatePhishingScore(targetUrl)

    let status: "safe" | "suspicious" | "danger"
    let message: string

    if (score > 50) {
      status = "danger"
      message = "PHISHING DETECTED!"
    } else if (score > 20) {
      status = "suspicious"
      message = "SUSPICIOUS ACTIVITY"
    } else {
      status = "safe"
      message = "URL APPEARS SAFE"
    }

    return NextResponse.json({
      status,
      score,
      message,
      details,
    })
  } catch (error) {
    console.error("[v0] Error in scan-url:", error)
    return NextResponse.json({ error: "Failed to scan URL" }, { status: 500 })
  }
}
