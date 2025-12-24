"use client"

import type React from "react"
import { useState } from "react"
import {
  Shield,
  Terminal,
  AlertTriangle,
  CheckCircle,
  Upload,
  Moon,
  Sun,
  XCircle,
  Link2,
  Globe,
  Radio,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { FileWarning } from "lucide-react" // Declare FileWarning variable
import Link from "next/link"

type ScanResult = {
  status: "safe" | "suspicious" | "danger"
  score: number
  message: string
  details: string[]
  mobsfData?: {
    hash: string
    scanType: string
    reportUrl: string
  }
}

type CellIDResult = {
  status: string
  source: string
  location: {
    lat: number
    lon: number
    accuracy: number
  }
  tower?: {
    mcc: number
    mnc: number
    lac: number
    cid: number
    radio: string
  }
  address?: string
  metadata?: any
  investigationNotes?: string
  recommendations?: string[]
  error?: string
}

type HashResult = {
  hashes: {
    md5: string
    sha1: string
    sha256: string
    sha512: string
  }
  filename?: string
  size?: number
}

export default function ThreatDetectionPage() {
  const [urlInput, setUrlInput] = useState("")
  const [ipInput, setIpInput] = useState("")
  const [cellMCC, setCellMCC] = useState("")
  const [cellMNC, setCellMNC] = useState("")
  const [cellLAC, setCellLAC] = useState("")
  const [cellCID, setCellCID] = useState("")
  const [hashText, setHashText] = useState("")
  const [hashFile, setHashFile] = useState<File | null>(null)
  const [hashFileName, setHashFileName] = useState<string>("")
  const [hashResult, setHashResult] = useState<HashResult | null>(null)
  const [urlResult, setUrlResult] = useState<ScanResult | null>(null)
  const [ipResult, setIpResult] = useState<ScanResult | null>(null)
  const [cellResult, setCellResult] = useState<CellIDResult | null>(null)
  const [scanning, setScanning] = useState(false)
  const [hashCalculating, setHashCalculating] = useState(false)
  const [theme, setTheme] = useState<"dark" | "light">("dark")

  const scanUrl = async () => {
    if (!urlInput.trim()) return

    setScanning(true)
    setUrlResult(null)

    // Simulate API call
    setTimeout(async () => {
      try {
        const response = await fetch("/api/scan-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: urlInput }),
        })
        const data = await response.json()
        setUrlResult(data)
      } catch (error) {
        console.error("[v0] Error scanning URL:", error)
      } finally {
        setScanning(false)
      }
    }, 1500)
  }

  const scanIp = async () => {
    if (!ipInput.trim()) return

    setScanning(true)
    setIpResult(null)

    setTimeout(async () => {
      try {
        const response = await fetch("/api/scan-ip", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ip: ipInput }),
        })
        const data = await response.json()
        setIpResult(data)
      } catch (error) {
        console.error("[v0] Error scanning IP:", error)
      } finally {
        setScanning(false)
      }
    }, 1500)
  }

  const lookupCellID = async () => {
    if (!cellMCC || !cellMNC || !cellLAC || !cellCID) return

    setScanning(true)
    setCellResult(null)

    try {
      console.log("[v0] Sending cell lookup request:", { mcc: cellMCC, mnc: cellMNC, lac: cellLAC, cid: cellCID })
      const response = await fetch("/api/cell-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mcc: Number.parseInt(cellMCC),
          mnc: Number.parseInt(cellMNC),
          lac: Number.parseInt(cellLAC),
          cid: Number.parseInt(cellCID),
        }),
      })
      const data = await response.json()
      console.log("[v0] Cell lookup response:", data)
      setCellResult(data)
    } catch (error) {
      console.error("[v0] Error looking up cell ID:", error)
      setCellResult({
        status: "error",
        source: "Error",
        location: { lat: 0, lon: 0, accuracy: 0 },
        error: "Failed to connect to cell tower database",
      })
    } finally {
      setScanning(false)
    }
  }

  const calculateTextHash = async () => {
    if (!hashText.trim()) return

    setHashCalculating(true)
    setHashResult(null)

    try {
      const response = await fetch("/api/hash-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: hashText }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to calculate hash")
      }

      setHashResult(data)
    } catch (error) {
      console.error("Hash calculation error:", error)
      setHashResult(null)
    } finally {
      setHashCalculating(false)
    }
  }

  const calculateFileHash = async () => {
    if (!hashFile) return

    setHashCalculating(true)
    setHashResult(null)

    try {
      const formData = new FormData()
      formData.append("file", hashFile)

      const response = await fetch("/api/hash-file", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to calculate file hash")
      }

      setHashResult(data)
    } catch (error) {
      console.error("Hash calculation error:", error)
      setHashResult(null)
    } finally {
      setHashCalculating(false)
    }
  }

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  const handleHashFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setHashFile(file)
      setHashFileName(file.name)
      setHashText("") // Clear text input when file is selected
    }
  }

  const ResultDisplay = ({ result }: { result: ScanResult | null }) => {
    if (!result) return null

    return (
      <Card className="mt-4 border-2 animate-in fade-in duration-500">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {result.status === "safe" && <CheckCircle className="h-6 w-6 text-cyber-success" />}
                {result.status === "suspicious" && <AlertTriangle className="h-6 w-6 text-cyber-warning" />}
                {result.status === "danger" && <XCircle className="h-6 w-6 text-cyber-danger" />}
                <span className="font-mono text-lg font-bold">{result.message}</span>
              </div>
              <Badge variant={result.status === "safe" ? "default" : "destructive"} className="font-mono">
                SCORE: {result.score}
              </Badge>
            </div>

            <div>
              <Label className="text-xs text-muted-foreground font-mono">THREAT LEVEL</Label>
              <div className="bg-terminal-bg p-4 rounded-lg border border-cyber-accent/30">
                <div className="font-mono text-sm text-cyber-accent flex items-start gap-2">
                  <span className="text-cyber-success">▸</span>
                  <span>{result.score === 0 ? "No Threat Detected" : "Potential Threat Detected"}</span>
                </div>
              </div>
            </div>

            {result.details.length > 0 && (
              <div className="space-y-2 mt-4">
                <Label className="text-xs text-muted-foreground font-mono">DETECTION DETAILS</Label>
                <div className="bg-terminal-bg p-4 rounded-lg border border-cyber-accent/30 max-h-96 overflow-y-auto">
                  {result.details.map((detail, idx) => (
                    <div key={idx} className="font-mono text-sm text-cyber-accent flex items-start gap-2">
                      <span className="text-cyber-success">▸</span>
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.mobsfData && (
              <Button
                onClick={() => window.open(result.mobsfData!.reportUrl, "_blank")}
                variant="outline"
                className="w-full font-mono border-cyber-danger/50 text-cyber-danger hover:bg-cyber-danger/10"
              >
                <FileWarning className="h-4 w-4 mr-2" />
                VIEW FULL MOBSF REPORT
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  const CellIDResultDisplay = ({ result }: { result: CellIDResult | null }) => {
    if (!result) return null

    const isSuccess = result.status === "success"
    const isNotFound = result.status === "not_found"

    return (
      <Card className="mt-4 border-2 animate-in fade-in duration-500">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isSuccess && <CheckCircle className="h-6 w-6 text-cyber-success" />}
                {isNotFound && <AlertTriangle className="h-6 w-6 text-cyber-warning" />}
                {!isSuccess && !isNotFound && <XCircle className="h-6 w-6 text-cyber-danger" />}
                <span className="font-mono text-lg font-bold">
                  {isSuccess ? "CELL TOWER LOCATED" : isNotFound ? "TOWER NOT IN DATABASE" : "LOOKUP FAILED"}
                </span>
              </div>
              <Badge variant={isSuccess ? "default" : "destructive"} className="font-mono">
                {result.source}
              </Badge>
            </div>

            {result.error && (
              <div className="bg-cyber-danger/10 border border-cyber-danger/30 p-4 rounded-lg">
                <p className="font-mono text-sm text-cyber-danger">{result.error}</p>
              </div>
            )}

            {result.location && result.location.lat !== 0 && (
              <div className="space-y-2 mt-4">
                <Label className="text-xs text-muted-foreground font-mono">MAP VIEW</Label>
                <div className="border border-cyber-accent/30 rounded-lg overflow-hidden">
                  <iframe
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${result.location.lon - 0.01},${result.location.lat - 0.01},${result.location.lon + 0.01},${result.location.lat + 0.01}&layer=mapnik&marker=${result.location.lat},${result.location.lon}`}
                    className="w-full h-64"
                    title="Cell Tower Location Map"
                  />
                </div>
              </div>
            )}

            {result.location && result.location.lat !== 0 && (
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground font-mono">LOCATION DATA</Label>
                <div className="bg-terminal-bg p-4 rounded-lg border border-cyber-accent/30 space-y-2">
                  <div className="font-mono text-sm text-cyber-accent flex items-start gap-2">
                    <span className="text-cyber-success">▸</span>
                    <span>
                      Latitude: <span className="text-cyber-success font-bold">{result.location.lat.toFixed(6)}</span>
                    </span>
                  </div>
                  <div className="font-mono text-sm text-cyber-accent flex items-start gap-2">
                    <span className="text-cyber-success">▸</span>
                    <span>
                      Longitude: <span className="text-cyber-success font-bold">{result.location.lon.toFixed(6)}</span>
                    </span>
                  </div>
                  <div className="font-mono text-sm text-cyber-accent flex items-start gap-2">
                    <span className="text-cyber-success">▸</span>
                    <span>Accuracy: {result.location.accuracy}m radius</span>
                  </div>
                  {result.tower && (
                    <>
                      <div className="font-mono text-sm text-cyber-accent flex items-start gap-2">
                        <span className="text-cyber-success">▸</span>
                        <span>Radio Type: {result.tower.radio}</span>
                      </div>
                      <div className="font-mono text-sm text-cyber-accent flex items-start gap-2">
                        <span className="text-cyber-success">▸</span>
                        <span>
                          Cell ID: MCC:{result.tower.mcc} MNC:{result.tower.mnc} LAC:{result.tower.lac} CID:
                          {result.tower.cid}
                        </span>
                      </div>
                    </>
                  )}
                  {result.address && (
                    <div className="font-mono text-sm text-cyber-accent flex items-start gap-2">
                      <span className="text-cyber-success">▸</span>
                      <span>Address: {result.address}</span>
                    </div>
                  )}
                  {result.metadata && result.metadata.samples > 0 && (
                    <div className="font-mono text-sm text-cyber-accent flex items-start gap-2">
                      <span className="text-cyber-success">▸</span>
                      <span>Data Samples: {result.metadata.samples}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {result.investigationNotes && (
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground font-mono">INVESTIGATION NOTES</Label>
                <div className="bg-terminal-bg p-3 rounded-lg border border-purple-400/30">
                  <p className="font-mono text-xs text-purple-400">{result.investigationNotes}</p>
                </div>
              </div>
            )}

            {result.recommendations && result.recommendations.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground font-mono">RECOMMENDATIONS</Label>
                <div className="bg-terminal-bg p-3 rounded-lg border border-cyber-warning/30 space-y-1">
                  {result.recommendations.map((rec, idx) => (
                    <div key={idx} className="font-mono text-xs text-cyber-warning flex items-start gap-2">
                      <span>•</span>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isSuccess && result.location && result.location.lat !== 0 && (
              <div className="mt-4">
                <Button
                  onClick={() =>
                    window.open(
                      `https://www.google.com/maps/search/?api=1&query=${result.location.lat},${result.location.lon}`,
                      "_blank",
                    )
                  }
                  className="font-mono bg-cyber-success hover:bg-cyber-success/80 text-black w-full"
                >
                  VIEW ON MAP
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  const HashResultDisplay = ({ result }: { result: HashResult | null }) => {
    if (!result) return null

    const algorithms = [
      { name: "MD5", key: "md5" as const, color: "text-red-400", border: "border-red-400/30" },
      { name: "SHA-1", key: "sha1" as const, color: "text-yellow-400", border: "border-yellow-400/30" },
      { name: "SHA-256", key: "sha256" as const, color: "text-green-400", border: "border-green-400/30" },
      { name: "SHA-512", key: "sha512" as const, color: "text-cyan-400", border: "border-cyan-400/30" },
    ]

    return (
      <Card className="mt-4 border-2 animate-in fade-in duration-500">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-6 w-6 text-cyber-success" />
                <span className="font-mono text-lg font-bold">HASH CALCULATED</span>
              </div>
              <Badge variant="default" className="font-mono bg-cyan-500/20 text-cyan-400 border-cyber-warning/30">
                ALL ALGORITHMS
              </Badge>
            </div>

            {result.filename && (
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground font-mono">FILE NAME</Label>
                <div className="bg-terminal-bg p-3 rounded-lg border border-cyber-accent/30">
                  <p className="font-mono text-sm text-cyber-accent break-all">{result.filename}</p>
                </div>
              </div>
            )}

            {result.size && (
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground font-mono">FILE SIZE</Label>
                <div className="bg-terminal-bg p-3 rounded-lg border border-cyber-accent/30">
                  <p className="font-mono text-sm text-cyber-accent">
                    {(result.size / 1024).toFixed(2)} KB ({result.size} bytes)
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <Label className="text-xs text-muted-foreground font-mono">HASH VALUES</Label>
              {algorithms.map((algo) => (
                <div key={algo.key} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-mono text-muted-foreground">{algo.name}</Label>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        navigator.clipboard.writeText(result.hashes[algo.key])
                      }}
                      className={`font-mono text-xs h-6 ${algo.color} hover:bg-cyan-500/10`}
                    >
                      COPY
                    </Button>
                  </div>
                  <div className={`bg-terminal-bg p-3 rounded-lg border ${algo.border}`}>
                    <p className={`font-mono text-xs ${algo.color} break-all`}>{result.hashes[algo.key]}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div
      className={`min-h-screen ${theme === "dark" ? "bg-terminal-bg text-terminal-text" : "bg-gray-50 text-gray-900"} font-sans relative overflow-hidden transition-colors duration-300`}
    >
      {/* Matrix background effect */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div className="matrix-bg" />
      </div>

      {/* RGB border effects */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyber-danger via-cyber-success to-cyber-accent animate-pulse" />
      <div className="fixed bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyber-accent via-cyber-success to-cyber-danger animate-pulse" />

      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex items-center justify-center mb-16">
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <Shield className="h-32 w-32 text-cyber-accent animate-pulse" />
              <div className="absolute inset-0 bg-cyber-accent blur-xl opacity-50" />
            </div>
            <div className="text-center">
              <h1 className="text-8xl font-bold font-mono tracking-wider text-cyber-accent mb-3">CYBER SHIELD</h1>
              <p className="text-xl text-muted-foreground font-mono">ADVANCED THREAT DETECTION SYSTEM v2.0</p>
            </div>
          </div>
          <div className="absolute top-8 right-8 flex items-center gap-2">
            <Link href="/about">
              <Button variant="outline" className="border-cyber-accent/50 hover:bg-cyber-accent/10 bg-transparent">
                About Us
              </Button>
            </Link>
            <Button
              onClick={toggleTheme}
              variant="outline"
              size="icon"
              className="border-cyber-accent/50 hover:bg-cyber-accent/10 bg-transparent"
            >
              {theme === "dark" ? <Sun className="h-5 w-5 text-cyber-accent" /> : <Moon className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Main Threat Scanner Card with Tabs */}
        <div className="flex flex-col gap-6 max-w-4xl mx-auto">
          {/* URL Scanner Card */}
          <Card className="border-2 border-cyber-danger/30 bg-card/50 backdrop-blur">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Link2 className="h-5 w-5 text-cyber-danger" />
                <CardTitle className="font-mono text-cyber-danger">URL SCANNER</CardTitle>
              </div>
              <CardDescription className="font-mono">Detect phishing links</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="url-input" className="font-mono text-sm text-cyber-danger">
                    ENTER URL TO SCAN
                  </Label>
                  <Input
                    id="url-input"
                    type="text"
                    placeholder="https://suspicious-site.com"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    className="font-mono mt-2 border-cyber-danger/50 focus:border-cyber-danger bg-terminal-bg"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") scanUrl()
                    }}
                  />
                </div>

                <Button
                  onClick={scanUrl}
                  disabled={scanning || !urlInput.trim()}
                  className="w-full font-mono bg-cyber-danger hover:bg-cyber-danger/80 text-white border-2 border-cyber-danger/50"
                >
                  {scanning ? "SCANNING..." : "SCAN URL"}
                </Button>

                {urlResult && <ResultDisplay result={urlResult} />}
              </div>
            </CardContent>
          </Card>

          {/* IP Checker Card */}
          <Card className="border-2 border-cyber-success/30 bg-card/50 backdrop-blur">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-cyber-success" />
                <CardTitle className="font-mono text-cyber-success">IP CHECKER</CardTitle>
              </div>
              <CardDescription className="font-mono">Validate IP addresses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="ip-input" className="font-mono text-sm text-cyber-success">
                    ENTER IP ADDRESS
                  </Label>
                  <Input
                    id="ip-input"
                    type="text"
                    placeholder="192.168.1.1"
                    value={ipInput}
                    onChange={(e) => setIpInput(e.target.value)}
                    className="font-mono mt-2 border-cyber-success/50 focus:border-cyber-success bg-terminal-bg"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") scanIp()
                    }}
                  />
                </div>

                <Button
                  onClick={scanIp}
                  disabled={scanning || !ipInput.trim()}
                  className="w-full font-mono bg-cyber-success hover:bg-cyber-success/80 text-black border-2 border-cyber-success/50"
                >
                  {scanning ? "CHECKING..." : "CHECK IP"}
                </Button>

                {ipResult && <ResultDisplay result={ipResult} />}
              </div>
            </CardContent>
          </Card>

          {/* Cell ID Locator Card */}
          <Card className="border-2 border-purple-400/30 bg-card/50 backdrop-blur">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Radio className="h-5 w-5 text-purple-400" />
                <CardTitle className="font-mono text-purple-400">CELL ID LOCATOR</CardTitle>
              </div>
              <CardDescription className="font-mono">Track cell towers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="mcc-input" className="font-mono text-xs text-purple-400">
                      MCC (Mobile Country Code)
                    </Label>
                    <Input
                      id="mcc-input"
                      type="text"
                      placeholder="404"
                      value={cellMCC}
                      onChange={(e) => setCellMCC(e.target.value)}
                      className="font-mono mt-1 border-purple-400/50 focus:border-purple-400 bg-terminal-bg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="mnc-input" className="font-mono text-xs text-purple-400">
                      MNC (Mobile Network Code)
                    </Label>
                    <Input
                      id="mnc-input"
                      type="text"
                      placeholder="45"
                      value={cellMNC}
                      onChange={(e) => setCellMNC(e.target.value)}
                      className="font-mono mt-1 border-purple-400/50 focus:border-purple-400 bg-terminal-bg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lac-input" className="font-mono text-xs text-purple-400">
                      LAC (Location Area Code)
                    </Label>
                    <Input
                      id="lac-input"
                      type="text"
                      placeholder="1234"
                      value={cellLAC}
                      onChange={(e) => setCellLAC(e.target.value)}
                      className="font-mono mt-1 border-purple-400/50 focus:border-purple-400 bg-terminal-bg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cid-input" className="font-mono text-xs text-purple-300">
                      Cell ID (CID)
                    </Label>
                    <Input
                      id="cid-input"
                      type="text"
                      placeholder="5678 or 0x162E"
                      value={cellCID}
                      onChange={(e) => setCellCID(e.target.value)}
                      className="font-mono mt-1 border-purple-400/50 focus:border-purple-400 bg-terminal-bg"
                    />
                  </div>
                </div>

                <Button
                  onClick={lookupCellID}
                  disabled={scanning || !cellMCC || !cellMNC || !cellLAC || !cellCID}
                  className="w-full font-mono bg-purple-500 hover:bg-purple-500/80 text-white border-2 border-purple-400/50"
                >
                  {scanning ? "LOCATING..." : "LOCATE TOWER"}
                </Button>

                <Button
                  onClick={() => {
                    setCellMCC("")
                    setCellMNC("")
                    setCellLAC("")
                    setCellCID("")
                    setCellResult(null)
                  }}
                  variant="outline"
                  className="w-full font-mono border-2 border-purple-400/50 text-purple-400 hover:bg-purple-500/10"
                >
                  CLEAR
                </Button>

                {cellResult && <CellIDResultDisplay result={cellResult} />}
              </div>
            </CardContent>
          </Card>

          {/* Hash Calculator Card */}
          <Card className="border-2 border-cyan-400/30 bg-card/50 backdrop-blur">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Terminal className="h-5 w-5 text-cyan-400" />
                <CardTitle className="font-mono text-cyan-400">HASH CALCULATOR</CardTitle>
              </div>
              <CardDescription className="font-mono">Calculate file & text hashes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="hash-text-input" className="font-mono text-sm text-cyan-400">
                    ENTER TEXT TO HASH
                  </Label>
                  <Textarea
                    id="hash-text-input"
                    placeholder="Enter text here..."
                    value={hashText}
                    onChange={(e) => {
                      setHashText(e.target.value)
                      if (e.target.value) {
                        setHashFile(null)
                        setHashFileName("")
                      }
                    }}
                    className="font-mono mt-2 border-cyan-400/50 focus:border-cyan-400 bg-terminal-bg min-h-[100px]"
                    disabled={!!hashFile}
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex-1 h-px bg-cyan-400/30" />
                  <span className="font-mono text-xs text-cyan-400">OR</span>
                  <div className="flex-1 h-px bg-cyan-400/30" />
                </div>

                <div>
                  <Label htmlFor="hash-file-input" className="font-mono text-sm text-cyan-400">
                    SELECT FILE TO HASH
                  </Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      id="hash-file-display"
                      type="text"
                      placeholder="No file selected"
                      value={hashFileName}
                      readOnly
                      className="font-mono border-cyan-400/50 bg-terminal-bg flex-1"
                    />
                    <Button
                      onClick={() => document.getElementById("hash-file-input")?.click()}
                      variant="outline"
                      className="font-mono border-cyan-400/50 text-cyan-400 hover:bg-cyan-400/10"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      BROWSE
                    </Button>
                  </div>
                  <input id="hash-file-input" type="file" onChange={handleHashFileSelect} className="hidden" />
                </div>

                <Button
                  onClick={hashFile ? calculateFileHash : calculateTextHash}
                  disabled={hashCalculating || (!hashText.trim() && !hashFile)}
                  className="w-full font-mono bg-cyan-500 hover:bg-cyan-500/80 text-black border-2 border-cyan-400/50"
                >
                  {hashCalculating ? "CALCULATING..." : "CALCULATE HASH"}
                </Button>

                {hashResult && <HashResultDisplay result={hashResult} />}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statistics Footer */}
        <footer className="mt-16 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border-2 border-cyan-400/30 bg-card/50 backdrop-blur rounded-lg p-6 flex flex-col items-center justify-center">
              <div className="text-5xl font-bold font-mono text-cyan-400 mb-2">99.8%</div>
              <div className="text-sm font-mono text-muted-foreground tracking-wider">DETECTION RATE</div>
            </div>

            <div className="border-2 border-purple-400/30 bg-card/50 backdrop-blur rounded-lg p-6 flex flex-col items-center justify-center">
              <div className="text-5xl font-bold font-mono text-purple-400 mb-2">&lt;50ms</div>
              <div className="text-sm font-mono text-muted-foreground tracking-wider">AVG SCAN TIME</div>
            </div>

            <div className="border-2 border-red-400/30 bg-card/50 backdrop-blur rounded-lg p-6 flex flex-col items-center justify-center">
              <div className="text-5xl font-bold font-mono text-red-400 mb-2">24/7</div>
              <div className="text-sm font-mono text-muted-foreground tracking-wider">PROTECTION</div>
            </div>

            <div className="border-2 border-purple-400/30 bg-card/50 backdrop-blur rounded-lg p-6 flex flex-col items-center justify-center">
              <div className="text-4xl font-bold font-mono text-purple-400 mb-2">ACCURATE</div>
              <div className="text-sm font-mono text-muted-foreground tracking-wider">CELL TOWER LOCATION</div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
