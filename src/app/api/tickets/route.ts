import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const currentCompany = await prisma.company.findUnique({
      where: { name: 'TechCorp' },
    })

    if (!currentCompany) {
      return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 })
    }

    const tickets = await prisma.ticket.findMany({
      where: { companyId: currentCompany.id },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(tickets)
  } catch (error) {
    console.error('Error fetching tickets:', error)
    return NextResponse.json({ error: 'Error fetching tickets' }, { status: 500 })
  }
}