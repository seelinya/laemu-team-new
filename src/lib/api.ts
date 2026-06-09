import { NextResponse } from 'next/server'

// JSON-Antwort mit offenen CORS-Headern, damit das (separat gehostete)
// Mitglieder-Frontend die öffentliche API lesen kann.
export function json(data: unknown, init?: ResponseInit) {
  const res = NextResponse.json(data, init)
  res.headers.set('Access-Control-Allow-Origin', '*')
  res.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
  return res
}

export function corsPreflight() {
  return json({}, { status: 204 })
}
