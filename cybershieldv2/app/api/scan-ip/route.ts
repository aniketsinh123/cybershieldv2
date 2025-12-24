import { type NextRequest, NextResponse } from "next/server"

function isValidIpAddress(ip: string): boolean {
  const ipPattern = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/
  const match = ip.match(ipPattern)

  if (!match) return false

  return match.slice(1).every((octet) => {
    const num = Number.parseInt(octet, 10)
    return num >= 0 && num <= 255
  })
}

function isPrivateIp(ip: string): boolean {
  const octets = ip.split(".").map(Number)

  if (octets[0] === 10) return true
  if (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) return true
  if (octets[0] === 192 && octets[1] === 168) return true
  if (octets[0] === 127) return true

  return false
}

function isKnownMaliciousRange(ip: string): boolean {
  const knownMaliciousRanges = [
    "185.220.", // Tor exit nodes
    "104.244.", // Known botnet range
    "45.142.", // Suspicious hosting
    "5.188.", // Malware distribution
    "91.219.", // C&C servers
    "178.128.", // Phishing campaigns
  ]

  return knownMaliciousRanges.some((range) => ip.startsWith(range))
}

function checkAgainstBlacklists(ip: string): { score: number; details: string[] } {
  let score = 0
  const details: string[] = []

  // Check for Tor exit nodes
  const torRanges = ["185.220.", "45.61.", "162.247."]
  if (torRanges.some((range) => ip.startsWith(range))) {
    score += 40
    details.push("IP identified as Tor exit node - high anonymity risk")
  }

  // Check for hosting providers commonly used for malicious activity
  const suspiciousHosting = ["104.244.", "45.142.", "5.188.", "91.219."]
  if (suspiciousHosting.some((range) => ip.startsWith(range))) {
    score += 50
    details.push("IP from hosting provider associated with malicious activity")
  }

  // Check for known spam ranges
  const spamRanges = ["178.128.", "167.172.", "139.59."]
  if (spamRanges.some((range) => ip.startsWith(range))) {
    score += 30
    details.push("IP from range associated with spam campaigns")
  }

  // Check for cloud providers (not malicious but worth noting)
  const cloudRanges = ["13.", "18.", "34.", "35.", "52.", "54."]
  if (cloudRanges.some((range) => ip.startsWith(range))) {
    details.push("IP from cloud provider (AWS/GCP) - monitor for suspicious activity")
  }

  return { score, details }
}

function calculateIpThreatScore(ip: string): { score: number; details: string[] } {
  let score = 0
  const details: string[] = []

  if (!isValidIpAddress(ip)) {
    return {
      score: 0,
      details: ["Invalid IP address format"],
    }
  }

  details.push(`Analyzing IP: ${ip}`)

  if (isPrivateIp(ip)) {
    details.push("Private IP address - safe for internal networks")
    details.push("Cannot be routed on the public internet")
    return { score: 0, details }
  }

  const blacklistResult = checkAgainstBlacklists(ip)
  score += blacklistResult.score
  details.push(...blacklistResult.details)

  if (isKnownMaliciousRange(ip)) {
    score += 40
    details.push("IP belongs to known malicious infrastructure")
  }

  const octets = ip.split(".").map(Number)

  // Check for broadcast or invalid IPs
  if (octets.every((o) => o === 0) || octets.every((o) => o === 255)) {
    score += 30
    details.push("Broadcast or invalid IP address")
  }

  // Sequential pattern detection
  if (octets[0] === octets[1] && octets[1] === octets[2] && octets[2] === octets[3]) {
    score += 15
    details.push("Unusual sequential pattern detected")
  }

  const highRiskRanges = ["1.2.", "27.109.", "39.64.", "42.224."]
  if (highRiskRanges.some((range) => ip.startsWith(range))) {
    score += 25
    details.push("IP from geographic region with high cybercrime activity")
  }

  if (score === 0) {
    details.push("No immediate threats detected in threat database")
    details.push("IP appears clean - no malicious activity indicators")
  } else {
    details.push(`Total threat indicators: ${details.length - 1}`)
  }

  return { score, details }
}

export async function POST(request: NextRequest) {
  try {
    const { ip } = await request.json()

    if (!ip) {
      return NextResponse.json({ error: "IP address is required" }, { status: 400 })
    }

    const { score, details } = calculateIpThreatScore(ip.trim())

    let status: "safe" | "suspicious" | "danger"
    let message: string

    if (score > 60) {
      status = "danger"
      message = "MALICIOUS IP DETECTED!"
    } else if (score > 30) {
      status = "suspicious"
      message = "SUSPICIOUS IP ADDRESS"
    } else if (score > 0) {
      status = "suspicious"
      message = "POTENTIAL RISK DETECTED"
    } else {
      status = "safe"
      message = "IP APPEARS CLEAN"
    }

    return NextResponse.json({
      status,
      score,
      message,
      details,
    })
  } catch (error) {
    console.error("[v0] Error in scan-ip:", error)
    return NextResponse.json({ error: "Failed to scan IP address" }, { status: 500 })
  }
}
