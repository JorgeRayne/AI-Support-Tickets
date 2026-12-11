export default function checkStatus(status, AiTicketFeedbacks) {
    const filteredStatus = AiTicketFeedbacks.filter((item) => 
         item.feedback.status === status
    )

    return filteredStatus;
}