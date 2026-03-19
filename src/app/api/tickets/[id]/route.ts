import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Función auxiliar simulada para envío de correos
async function sendEmailNotification(ticketId: string, companyId: string) {
  return new Promise((resolve) => {
    console.log(`Enviando notificación urgente para el ticket ${ticketId}...`)
    resolve(true)
  })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { status } = await request.json()

    const currentCompany = await prisma.company.findUnique({
      where: { name: 'TechCorp' },
    })

    if (!currentCompany) {
      return NextResponse.json({ error: 'Empresa no encontrada' }, { status: 404 })
    }

    const ticket = await prisma.ticket.findFirst({
      where: {
        id,
        companyId: currentCompany.id,
      },
    })

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket no encontrado' }, { status: 404 })
    }

    if (ticket.priority === 'Urgente' && status === 'Resuelto') {
      await sendEmailNotification(ticket.id, ticket.companyId)
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id: ticket.id },
      data: { status },
    })

    return NextResponse.json(updatedTicket)
  } catch (error) {
    console.error('Error updating ticket:', error)
    return NextResponse.json({ error: 'Error updating ticket' }, { status: 500 })
  }
}