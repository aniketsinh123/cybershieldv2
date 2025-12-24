import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { mcc, mnc, lac, cid } = await request.json()

    if (!mcc || !mnc || !lac || !cid) {
      return NextResponse.json({ error: "Missing required cell tower parameters" }, { status: 400 })
    }

    const OPENCELLID_API_KEY = process.env.OPENCELLID_API_KEY || "pk.18cdabc2638063b2b8f2169b9f1b583f"

    // Query OpenCellID database using their GET API
    const params = new URLSearchParams({
      key: OPENCELLID_API_KEY,
      mcc: mcc.toString(),
      mnc: mnc.toString(),
      lac: lac.toString(),
      cellid: cid.toString(),
      format: "json",
    })

    const opencellIdUrl = `https://opencellid.org/cell/get?${params.toString()}`

    const response = await fetch(opencellIdUrl, {
      method: "GET",
      headers: {
        "User-Agent": "PhishShield-LawEnforcement/2.0",
      },
    })

    const data = await response.json()

    if (data.error || data.code) {
      // Try fallback with Unwired Labs
      try {
        const unwiredLabsResponse = await fetch("https://us1.unwiredlabs.com/v2/process.php", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token: OPENCELLID_API_KEY,
            radio: "gsm",
            mcc: Number.parseInt(mcc),
            mnc: Number.parseInt(mnc),
            cells: [
              {
                lac: Number.parseInt(lac),
                cid: Number.parseInt(cid),
              },
            ],
            address: 1,
          }),
        })

        const unwiredData = await unwiredLabsResponse.json()

        if (unwiredData.status === "ok" && unwiredData.lat && unwiredData.lon) {
          return NextResponse.json({
            status: "success",
            source: "Unwired Labs Geolocation",
            location: {
              lat: unwiredData.lat,
              lon: unwiredData.lon,
              accuracy: unwiredData.accuracy || 1500,
            },
            tower: {
              mcc: Number.parseInt(mcc),
              mnc: Number.parseInt(mnc),
              lac: Number.parseInt(lac),
              cid: Number.parseInt(cid),
              radio: "GSM",
            },
            address: unwiredData.address || "Address not available",
            metadata: {
              fallback: true,
              samples: 0,
            },
            investigationNotes:
              "Location retrieved via Unwired Labs geolocation service. This is a fallback method with estimated accuracy.",
          })
        }
      } catch (fallbackError) {
        console.error("Unwired Labs fallback failed:", fallbackError)
      }

      return NextResponse.json({
        status: "not_found",
        source: "Database Query Failed",
        error: data.error || "Cell tower not found in database",
        location: {
          lat: 0,
          lon: 0,
          accuracy: 0,
        },
        tower: {
          mcc: Number.parseInt(mcc),
          mnc: Number.parseInt(mnc),
          lac: Number.parseInt(lac),
          cid: Number.parseInt(cid),
          radio: "Unknown",
        },
        investigationNotes:
          "⚠️ CRITICAL: Cell tower not found in any database. Possible reasons: New tower not yet mapped, incorrect cell ID parameters, or tower in remote/restricted area. Recommend manual verification and cross-reference with telecom provider records.",
        recommendations: [
          "Contact mobile network operator directly for tower location",
          "Verify MCC, MNC, LAC, and CID values are correct",
          "Check if cell tower is newly installed (may not be in database yet)",
          "Consider requesting data from telecom regulatory authority",
        ],
      })
    }

    // Check if we got valid data from OpenCellID
    if (data && data.lat && data.lon) {
      return NextResponse.json({
        status: "success",
        source: "OpenCellID Database",
        location: {
          lat: Number.parseFloat(data.lat),
          lon: Number.parseFloat(data.lon),
          accuracy: data.range || 1000,
        },
        tower: {
          mcc: Number.parseInt(mcc),
          mnc: Number.parseInt(mnc),
          lac: Number.parseInt(lac),
          cid: Number.parseInt(cid),
          radio: data.radio || "Unknown",
        },
        metadata: {
          changeable: data.changeable || 1,
          created: data.created || null,
          updated: data.updated || null,
          averageSignal: data.averageSignal || null,
          samples: data.samples || 0,
        },
        investigationNotes:
          "Cell tower location retrieved from OpenCellID database. Accuracy depends on number of samples and tower type. This data is suitable for law enforcement investigation purposes.",
      })
    }

    // If no valid coordinates, return not found
    return NextResponse.json({
      status: "not_found",
      source: "OpenCellID Query",
      error: "Cell tower coordinates not available",
      location: {
        lat: 0,
        lon: 0,
        accuracy: 0,
      },
      tower: {
        mcc: Number.parseInt(mcc),
        mnc: Number.parseInt(mnc),
        lac: Number.parseInt(lac),
        cid: Number.parseInt(cid),
        radio: "Unknown",
      },
      investigationNotes:
        "Cell tower exists in database but coordinates are not available. This may indicate incomplete data submission or pending verification.",
      recommendations: [
        "Try alternative cell tower databases",
        "Contact network operator for precise coordinates",
        "Cross-reference with nearby towers in the same LAC",
      ],
    })
  } catch (error) {
    console.error("Cell ID lookup error:", error)
    return NextResponse.json(
      {
        status: "error",
        source: "System Error",
        error: "Failed to lookup cell tower location",
        location: {
          lat: 0,
          lon: 0,
          accuracy: 0,
        },
        investigationNotes:
          "System error occurred during lookup. This may indicate API connectivity issues or invalid parameters. Check server logs for details.",
      },
      { status: 500 },
    )
  }
}
