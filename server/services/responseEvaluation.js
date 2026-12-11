import aiTicket from './ai/aiTicket.js'

export default async function aiAnalyticsEvaluaion() {
    const aiTicketStatus = await aiTicket. getStatus();

    return aiTicketStatus
}